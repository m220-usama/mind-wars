// Mind Wars online: lobby, rooms and chat on Firebase Realtime Database (free Spark plan). Loaded only when "Online" is opened.
(function(){
const I=I18N;
Object.assign(I.ar,{onTitle:"اللعب أونلاين",yourName:"اسمك",create:"إنشاء غرفة",join:"دخول غرفة",code:"كود الغرفة",joinGo:"ادخل",
 fillBots:"املأ المقاعد الفاضية بكمبيوتر",lobbyWait:"بانتظار اللاعبين…",startNow:"ابدأ الآن",players:"اللاعبون",back:"رجوع",
 needTwo:"محتاجين لاعبين اثنين على الأقل",noRoom:"الغرفة مش موجودة",started:"المباراة بدأت بالفعل",full:"الغرفة ممتلئة (4)",
 conn:"جاري الاتصال…",noCfg:"ملف firebase-config.js مش موجود أو ناقص. أضفه في مجلد src.",err:"حصل خطأ في الاتصال",hostLeft:"صاحب الغرفة خرج",
 pubTitle:"الغرف المفتوحة",pubRefresh:"تحديث",pubLoad:"بجيب الغرف…",pubNone:"مفيش غرف مفتوحة دلوقتي. اعمل غرفة أو ابعت الكود لأصحابك",pubErr:"قائمة الغرف مش متاحة دلوقتي. تقدر تدخل بكود الغرفة",pubJoin:"دخول",needName:"اكتب اسمك الأول فوق",resume:"↩ ارجع للمباراة",resumeGone:"المباراة دي خلصت أو اتقفلت",resumeHost:"صاحب الغرفة خرج، فالمباراة وقفت. ابدأ غرفة جديدة",chat:"دردشة",send:"إرسال",msgPh:"اكتب رسالة…",langNote:"لغة المباراة هي لغة صاحب الغرفة",secs:"ث",host:"(صاحب الغرفة)"});
Object.assign(I.en,{onTitle:"Play online",yourName:"Your name",create:"Create room",join:"Join room",code:"Room code",joinGo:"Join",
 fillBots:"Fill empty seats with bots",lobbyWait:"Waiting for players…",startNow:"Start now",players:"Players",back:"Back",
 needTwo:"Need at least 2 players",noRoom:"Room not found",started:"Match already started",full:"Room is full (4)",
 conn:"Connecting…",noCfg:"firebase-config.js is missing or incomplete. Add it in the src folder.",err:"Connection error",hostLeft:"The host left",
 pubTitle:"Open rooms",pubRefresh:"Refresh",pubLoad:"Loading rooms…",pubNone:"No open rooms right now. Create one or share your code",pubErr:"The room list is not available right now. You can still join with a room code",pubJoin:"Join",needName:"Type your name above first",resume:"↩ Back to the match",resumeGone:"That match has ended or closed",resumeHost:"The host left, so the match stopped. Start a new room",chat:"Chat",send:"Send",msgPh:"Type a message…",langNote:"Match language is the host's language",secs:"s",host:"(host)"});
const t=k=>MW.t(k),esc=MW.esc,$=MW.$;
const CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',LOBBY_MS=30000;
let FB=null,code=null,isHost=false,subs=[],timers=[],started=false,seatList=null,turnId=0,present={},curPlayers={};
let chatOn=false,unread=0,lastSend=0,chatBox=null;
const nm=()=>(localStorage.getItem('mw_name')||'').trim().slice(0,20);
const MK='mw_match';
const savedMatch=()=>{try{const m=JSON.parse(localStorage.getItem(MK)||'null');return m&&m.code?m:null}catch(e){return null}};
const saveMatch=c=>{try{localStorage.setItem(MK,JSON.stringify({code:c,t:Date.now()}))}catch(e){}};
const clearMatch=()=>{try{localStorage.removeItem(MK)}catch(e){}};
const PUBT=10*60*1000;
let pubOK=true;
async function pubSet(){if(!isHost||!code||!pubOK)return;
  try{const n=Object.keys(curPlayers||{}).length||1;
    await FB.set('pub/'+code,{nm:clean(nm())||'?',pl:n,mx:4,lg:MW.getLang(),lv:MW.getCfg().level,t:FB.now()});
    FB.dropOnDisconnect('pub/'+code);
  }catch(e){pubOK=false}
}
async function pubDel(){if(!code)return;try{await FB.remove('pub/'+code)}catch(e){}}
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,20);
const bq=q=>(window.MWAuth&&MWAuth.badge)?MWAuth.badge(q):'';
const prof=()=>(window.MWAuth&&MWAuth.prof)?MWAuth.prof():{g:'',c:''};
// If the database rules do not accept the extra fields yet, fall back to the plain record so rooms keep working.
async function setPlayer(uid,rec){
  try{await FB.set(P('players/'+uid),rec)}
  catch(e){
    if(rec.a!==undefined){const r0=Object.assign({},rec);delete r0.a;try{await FB.set(P('players/'+uid),r0);return}catch(e0){}}
    if(rec.g||rec.c){const r=Object.assign({},rec);delete r.g;delete r.c;delete r.a;await FB.set(P('players/'+uid),r)}
    else throw e;
  }
}
async function load(){
  if(FB)return FB;
  if(window.MW_FB_ADAPTER)return FB=await window.MW_FB_ADAPTER();
  // Share the one Firebase session that auth.js already opened (account or guest), so the uid never flips.
  if(window.MWAuth&&MWAuth.fbApi){try{return FB=await MWAuth.fbApi()}catch(e){console.error(e)}}
  if(!window.FIREBASE_CONFIG){
    await new Promise(r=>{const s=document.createElement('script');s.src='firebase-config.js?'+Date.now();s.onload=r;s.onerror=r;document.head.appendChild(s)});
  }
  const c=window.FIREBASE_CONFIG;
  if(!c||!c.apiKey||!c.databaseURL)throw new Error('cfg');
  const base='https://www.gstatic.com/firebasejs/13.4.0/';
  const [A,D,U]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-database.js'),import(base+'firebase-auth.js')]);
  const app=(A.getApps&&A.getApps().length)?A.getApp():A.initializeApp(c),auth=U.getAuth(app);
  if(!auth.currentUser)await U.signInAnonymously(auth);
  const db=D.getDatabase(app),R=p=>D.ref(db,p);
  return FB={uid:auth.currentUser.uid,
    get:async p=>(await D.get(R(p))).val(),
    set:(p,v)=>D.set(R(p),v),
    on:(p,cb,lim)=>D.onValue(lim?D.query(R(p),D.limitToLast(lim)):R(p),s=>cb(s.val())),
    push:(p,v)=>D.push(R(p),v),
    remove:p=>D.remove(R(p)),
    dropOnDisconnect:p=>D.onDisconnect(R(p)).remove(),
    now:()=>Date.now()};
}
const P=s=>'rooms/'+code+(s?'/'+s:'');
function sub(p,cb,lim){const u=FB.on(p,cb,lim);subs.push(u);return u}
// A dropped connection removes the player from the room, so re-announce whenever the socket comes back.
function presence(){
  if(!FB||!code)return;
  const me=()=>curPlayers[FB.uid]||present[FB.uid]||{};
  const say=()=>{if(!FB||!code)return;const m=me();
    const p=prof();
    setPlayer(FB.uid,{name:clean(m.name||nm())||'?',j:m.j||FB.now(),g:p.g||null,c:p.c||null,a:p.a||null}).catch(()=>{});
    FB.dropOnDisconnect(P('players/'+FB.uid));};
  FB.on('.info/connected',v=>{if(v===true)say()});
}
function clearAll(){subs.forEach(u=>{try{u()}catch(e){}});subs=[];timers.forEach(clearInterval);timers=[]}
function leaveRoom(){
  const c=code,h=isHost;starting=false;clearAll();
  if(h&&code)pubDel();
  if(FB&&c){try{h?FB.remove('rooms/'+c):FB.remove('rooms/'+c+'/players/'+FB.uid)}catch(e){}}
  code=null;isHost=false;started=false;seatList=null;present={};curPlayers={};hideChat();clearMatch();
}
function screen(html){$.innerHTML=html}
function menuBtn(){const b=document.getElementById('bk');if(b)b.onclick=()=>{leaveRoom();MW.menu()}}
function showMain(msg){
  clearAll();
  screen(`<h1>🌐 ${t('onTitle')}</h1><div class="card"><div>${t('yourName')}</div><input id="nm" maxlength="20" value="${esc(nm())}">
  <div style="margin-top:10px"><label><input type="checkbox" id="bt" checked> ${t('fillBots')}</label></div>
  <div class="row" style="margin-top:6px">${['easy','medium','hard'].map(k=>`<button class="${MW.getCfg().level===k?'on':'sec'}" data-l="${k}">${t(k)}</button>`).join('')}</div>
  ${savedMatch()?`<button class="sec" id="rs">${t('resume')}</button>`:''}
  <button id="cr">${t('create')}</button>
  <div style="margin-top:10px">${t('code')}</div><input id="cd" maxlength="5" autocapitalize="characters" style="text-transform:uppercase"><button class="sec" id="jn">${t('join')}</button></div>
  <div class="card"><div style="font-weight:700">${t('pubTitle')}</div><div id="pubL"><div class="cat">${t('pubLoad')}</div></div><button class="sec" id="pubR">${t('pubRefresh')}</button></div>
  <div class="msg">${esc(msg||'')}</div><div class="cat" style="text-align:center">${t('langNote')}</div><button class="sec" id="bk">${t('back')}</button>`);
  menuBtn();
  $.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{MW.getCfg().level=b.dataset.l;showMain()});
  const name=()=>{const v=clean(document.getElementById('nm').value);if(!v){document.getElementById('nm').focus();return null}localStorage.setItem('mw_name',v);return v};
  document.getElementById('cr').onclick=()=>{const n=name();if(n)create(n,document.getElementById('bt').checked)};
  const rs=document.getElementById('rs');if(rs)rs.onclick=()=>resume();
  const loadPub=async()=>{
    const el=document.getElementById('pubL');if(!el)return;
    el.innerHTML=`<div class="cat">${t('pubLoad')}</div>`;
    try{
      await load();
      const v=await FB.get('pub')||{},now=FB.now();
      const rows=Object.keys(v).map(c=>Object.assign({c},v[c]||{})).filter(r=>r&&now-(r.t||0)<PUBT).sort((x,y)=>(y.t||0)-(x.t||0)).slice(0,8);
      el.innerHTML=rows.length?rows.map(r=>`<button class="sec pubj" data-c="${esc(r.c)}" style="text-align:start;font-weight:600">${esc(clean(r.nm))} · ${(r.pl||1)}/4 · ${esc(t(r.lv||'medium'))}</button>`).join(''):`<div class="cat">${t('pubNone')}</div>`;
      el.querySelectorAll('.pubj').forEach(x=>x.onclick=()=>{const n=name();if(!n){const m=document.querySelector('.msg');if(m)m.textContent=t('needName');return}join(n,x.dataset.c)});
    }catch(e){el.innerHTML=`<div class="cat">${t('pubErr')}</div>`}
  };
  const pr=document.getElementById('pubR');if(pr)pr.onclick=loadPub;
  loadPub();
  document.getElementById('jn').onclick=()=>{const n=name();const c=document.getElementById('cd').value.trim().toUpperCase();if(n&&c)join(n,c)};
}
async function connect(){screen(`<h1>🌐</h1><div class="msg">${t('conn')}</div>`);try{await load();return true}catch(e){showMain(e&&e.message==='cfg'?t('noCfg'):t('err'));console.error(e);return false}}
async function create(name,bots){
  if(!await connect())return;
  try{
    let c,tries=0;
    do{c=Array.from({length:5},()=>CH[Math.floor(Math.random()*CH.length)]).join('');tries++}while(tries<8&&await FB.get('rooms/'+c+'/meta'));
    code=c;isHost=true;started=false;
    await FB.set(P('meta'),{host:FB.uid,status:'lobby',bots:!!bots,lang:MW.getLang(),level:MW.getCfg().level,t0:FB.now()});
    const p=prof();
    await setPlayer(FB.uid,{name,j:FB.now(),g:p.g||null,c:p.c||null,a:p.a||null});
    FB.dropOnDisconnect(P());
    lobby(name);
    pubOK=true;pubSet();
  }catch(e){console.error(e);code=null;showMain(t('err'))}
}
async function join(name,c){
  if(!await connect())return;
  try{
    const meta=await FB.get('rooms/'+c+'/meta');
    if(!meta)return showMain(t('noRoom'));
    if(meta.status!=='lobby')return showMain(t('started'));
    const pl=await FB.get('rooms/'+c+'/players')||{};
    if(Object.keys(pl).length>=4)return showMain(t('full'));
    code=c;isHost=false;started=false;
    MW.setLang(meta.lang==='en'?'en':'ar',true);
    const p=prof();
    await setPlayer(FB.uid,{name,j:FB.now(),g:p.g||null,c:p.c||null,a:p.a||null});
    FB.dropOnDisconnect(P('players/'+FB.uid));
    lobby(name,meta);
  }catch(e){console.error(e);code=null;showMain(t('err'))}
}
function lobby(myName,meta){
  let t0=meta?meta.t0:FB.now(),bots=meta?meta.bots:true;
  const render=()=>{
    const ids=Object.keys(curPlayers).sort((a,b)=>(curPlayers[a].j||0)-(curPlayers[b].j||0));
    const left=Math.max(0,Math.ceil((LOBBY_MS-(FB.now()-t0))/1000));
    screen(`<h1>🌐 ${esc(code)}</h1><div class="card"><div>${t('players')} (${ids.length}/4)</div>${ids.map(u=>`<div class="pill" style="background:#35507f;display:block;margin:4px 0">${bq(curPlayers[u])}${esc(clean(curPlayers[u].name))}${u===FB.uid?' ★':''}</div>`).join('')}
    ${isHost&&ids.length<2&&!bots?`<div class="msg">${t('needTwo')}</div>`:`<div class="msg">${t('lobbyWait')} ${isHost?left+' '+t('secs'):''}</div>`}</div>
    ${isHost?`<button id="sn">${t('startNow')}</button>`:''}<button class="sec" id="bk">${t('back')}</button>`);
    menuBtn();const sn=document.getElementById('sn');if(sn)sn.onclick=()=>startMatch();
  };
  presence();
  sub(P('players'),v=>{curPlayers=v||{};present=curPlayers;if(!started){render();if(isHost)pubSet()}checkFull()},0);
  sub(P('meta'),m=>{
    if(!m){if(code&&!isHost&&!started){clearAll();code=null;hideChat();showMain(t('hostLeft'))}return}
    if(!isHost&&m.status==='play'&&!started){beginClient(m)}
  });
  showChat();
  if(isHost){timers.push(setInterval(()=>{if(started)return;render();checkFull();
    const n=Object.keys(curPlayers).length;if(FB.now()-t0>=LOBBY_MS&&(n>=2||bots))startMatch()},1000))}
  function checkFull(){if(isHost&&!started&&Object.keys(curPlayers).length>=4)startMatch()}
  render();
}
function net(){
  const n={uid:FB.uid,host:isHost,present:u=>!!present[u],
    publish:s=>FB.set(P('state'),s),
    respond:(id,v)=>{const o={id,c:v.c};if(v.s)o.s=v.s;if(Array.isArray(v.u)&&v.u.length)o.u=v.u.slice(0,3).map(String);return FB.set(P('resp/'+FB.uid),o)},
    request:(uid,turn,ms)=>new Promise(res=>{
      const id=++turnId;let un=null,done=false;
      const fin=v=>{if(done)return;done=true;clearTimeout(to);try{un&&un()}catch(e){}res(v)};
      const to=setTimeout(()=>fin(null),ms);
      un=FB.on(P('resp/'+uid),v=>{if(v&&v.id===id)fin(v)});
      const o=JSON.parse(JSON.stringify(Object.assign({},turn,{id,uid})));
      FB.set(P('turn'),o).catch(()=>fin(null));
    }),
    rematch:sts=>{if(!isHost||!code)return;
      FB.get(P('meta')).then(m=>{if(!m)return;const n=(m.n||0)+1;
        FB.set(P('meta'),Object.assign({},m,{status:'play',n,seats:sts})).then(()=>{
          MW.setLang(m.lang==='en'?'en':'ar',true);
          MW.hostGame(sts,net(),m.level).then(()=>{});
        });
      }).catch(()=>{});},
    leave:()=>leaveRoom()};
  return n;
}
let starting=false;
function startMatch(){
  if(started||starting||!isHost)return;starting=true;
  const ids=Object.keys(curPlayers).filter(u=>u!==FB.uid).sort((a,b)=>(curPlayers[a].j||0)-(curPlayers[b].j||0));
  const humans=[FB.uid,...ids].filter(u=>curPlayers[u]).slice(0,4).map(u=>({type:'human',uid:u,name:clean(curPlayers[u].name)||'?',g:curPlayers[u].g||'',c:curPlayers[u].c||'',a:curPlayers[u].a||0}));
  FB.get(P('meta')).then(m=>{
    starting=false;
    if(!m||started)return;
    let sts=humans.slice();
    if(m.bots){while(sts.length<4)sts.push({type:'bot',g:Math.random()<.5?'m':'f',a:(window.MWAuth&&MWAuth.bots)?MWAuth.bots(sts.length,0)[sts.length-1]:0})}
    else if(sts.length<2)return;
    started=true;clearAll();
    if(isHost)pubDel();
    present=curPlayers;
    sub(P('players'),v=>{present=v||{}});
    showChat();
    FB.set(P('meta'),Object.assign({},m,{status:'play',seats:sts})).then(()=>{
      MW.setLang(m.lang==='en'?'en':'ar',true);
      const n=net();
      presence();
      MW.hostGame(sts,n,m.level).then(()=>{});
    });
  });
}
function beginClient(m){
  started=true;
  const sts=Array.from(m.seats||[]);
  if(!sts.some(s=>s.uid===FB.uid)){clearAll();leaveRoom();return showMain(t('full'))}
  clearAll();
  present={};
  MW.setLang(m.lang==='en'?'en':'ar',true);
  const n=net();
  presence();
  MW.clientGame(sts,n);
  saveMatch(code);
  sub(P('players'),v=>{present=v||{}});
  sub(P('state'),s=>MW.onState(s));
  sub(P('turn'),v=>MW.onTurn(v));
  let mn=m.n||1;
  sub(P('meta'),mm=>{
    if(!mm&&code){clearAll();code=null;hideChat();if(MW.isActive()){const done=document.getElementById('ag');if(!done){alert(t('hostLeft'));MW.leaveGame()}}return}
    if(mm&&mm.status==='play'&&(mm.n||1)!==mn){mn=mm.n||1;MW.clientGame(Array.from(mm.seats||[]),net())}
  });
  showChat();
}
// Re-enter a match that is still running after the page or the app was closed.
async function resume(){
  const m=savedMatch();
  if(!m)return showMain();
  if(!await connect())return;
  try{
    const meta=await FB.get('rooms/'+m.code+'/meta');
    if(!meta||meta.status!=='play'){clearMatch();return showMain(t('resumeGone'))}
    if(meta.host===FB.uid){clearMatch();return showMain(t('resumeHost'))}
    const sts=Array.from(meta.seats||[]);
    if(!sts.some(s=>s.uid===FB.uid)){clearMatch();return showMain(t('resumeGone'))}
    code=m.code;isHost=false;started=true;
    clearAll();present={};
    MW.setLang(meta.lang==='en'?'en':'ar',true);
    const n=net();
    presence();
    MW.clientGame(sts,n);
    saveMatch(code);
    sub(P('players'),v=>{present=v||{}});
    sub(P('state'),s=>MW.onState(s));
    sub(P('turn'),v=>MW.onTurn(v));
    sub(P('meta'),mm=>{if(!mm&&code){clearAll();code=null;clearMatch();hideChat();if(MW.isActive()){const done=document.getElementById('ag');if(!done){alert(t('hostLeft'));MW.leaveGame()}}}});
    showChat();
  }catch(e){showMain(t('err'))}
}
// ---- chat ----
function ensureChat(){
  if(chatBox)return chatBox;
  const st=document.createElement('style');
  st.textContent='#mwc{position:fixed;bottom:8px;inset-inline-start:8px;z-index:50;font-size:14px}#mwc .tg{width:auto;padding:8px 14px;border-radius:20px;margin:0}#mwc .pn{display:none;width:min(320px,92vw);background:#243759;border:1px solid #fff3;border-radius:12px;padding:8px;margin-bottom:6px}#mwc.o .pn{display:block}#mwc .ls{height:160px;overflow-y:auto;font-size:13px;margin-bottom:6px}#mwc .ls div{margin:2px 0;word-break:break-word}#mwc .ls b{color:#e0b04a}#mwc .fm{display:flex;gap:6px}#mwc .fm input{flex:1;min-width:0}#mwc .fm button{width:auto;margin:0;padding:6px 12px}#mwc .bd{background:#c0392b;border-radius:10px;padding:0 6px;font-size:12px}input{font:inherit;padding:10px;border-radius:10px;border:0;width:100%;margin:4px 0;background:#fff;color:#1b2a49}';
  document.head.appendChild(st);
  chatBox=document.createElement('div');chatBox.id='mwc';chatBox.style.display='none';
  chatBox.innerHTML='<div class="pn"><div class="ls"></div><form class="fm"><input maxlength="140" autocomplete="off"><button type="submit"></button></form></div><button class="tg"></button>';
  document.body.appendChild(chatBox);
  const tg=chatBox.querySelector('.tg');
  tg.onclick=()=>{chatOn=!chatOn;chatBox.classList.toggle('o',chatOn);if(chatOn){unread=0;lab();const l=chatBox.querySelector('.ls');l.scrollTop=l.scrollHeight}};
  chatBox.querySelector('form').onsubmit=e=>{e.preventDefault();sendChat()};
  return chatBox;
}
function lab(){chatBox.querySelector('.tg').innerHTML='💬 '+esc(t('chat'))+(unread?` <span class="bd">${unread}</span>`:'');chatBox.querySelector('form button').textContent=t('send');chatBox.querySelector('input').placeholder=t('msgPh')}
function showChat(){
  ensureChat();chatBox.style.display='';lab();let first=true,seen=0;
  sub(P('chat'),v=>{
    const keys=Object.keys(v||{}).sort(),l=chatBox.querySelector('.ls');
    l.innerHTML='';
    keys.forEach(k=>{const m=v[k];if(!m||typeof m.text!=='string')return;const d=document.createElement('div'),b=document.createElement('b');b.textContent=clean(m.name)+': ';d.appendChild(b);d.appendChild(document.createTextNode(m.text.slice(0,140)));l.appendChild(d)});
    l.scrollTop=l.scrollHeight;
    if(!first&&!chatOn&&keys.length>seen)unread+=keys.length-seen;
    seen=keys.length;first=false;lab();
  },30);
}
function hideChat(){if(chatBox){chatBox.style.display='none';chatBox.classList.remove('o');chatOn=false;unread=0;chatBox.querySelector('.ls').innerHTML=''}}
function sendChat(){
  const inp=chatBox.querySelector('input'),txt=inp.value.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,140);
  if(!txt||!code||FB.now()-lastSend<2000)return;
  lastSend=FB.now();inp.value='';
  const me=curPlayers[FB.uid]||present[FB.uid];
  FB.push(P('chat'),{uid:FB.uid,name:clean((me&&me.name)||nm())||'?',text:txt,t:FB.now()}).catch(()=>{});
}
window.MWOnline={open:()=>showMain(),close:()=>{if(code)leaveRoom();else hideChat()},_dbg:()=>({code,isHost,started})};
})();
