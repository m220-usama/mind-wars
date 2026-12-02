// Mind Wars v0.4 (online ready): territory quiz on a world map (24 regions) vs 1-3 bots. Timed questions and a flags category.
const QTIME=15;
Object.assign(I18N.ar.cats,{flags:"أعلام الدول"});Object.assign(I18N.en.cats,{flags:"Flags"});
I18N.ar.timeUp="انتهى الوقت!";I18N.en.timeUp="Time is up!";
I18N.ar.flagQ="لأي دولة هذا العلم؟";I18N.en.flagQ="Which country does this flag belong to?";
I18N.ar.turnOf="الدور على:";I18N.en.turnOf="Turn:";I18N.ar.defend="دافع عن منطقتك";I18N.en.defend="Defend your region";I18N.ar.leave="خروج";I18N.en.leave="Leave";I18N.ar.sec="ث";I18N.en.sec="s";
(function(){const f=document.createElement('script');f.src='data/flags.js';document.head.appendChild(f);
const st=document.createElement('style');st.textContent='.tbar{height:6px;border-radius:3px;background:#12203b;margin:8px 0;overflow:hidden}.tbar i{display:block;height:100%;width:100%;background:#e0b04a;transition:width .1s linear}.tbar i.low{background:#c0392b}.tnum{font-size:13px;opacity:.8;text-align:end}.flagimg{display:block;margin:8px auto;width:192px;max-width:70%;height:auto;border:1px solid #fff3;border-radius:4px}';document.head.appendChild(st)})();
const WAR_ROUNDS=12,BONUS=2,LEVELS={easy:.4,medium:.6,hard:.8};
const COLORS=['#2e8b57','#c0392b','#2980b9','#d68910'];
const CONT_BASE={as:['#b5694a','#a05a3e'],af:['#c9a227','#b38f1f'],na:['#4a8fb3','#3d7a9a'],sa:['#6a994e','#5a8541'],eu:['#8e6bbf','#7a59a8'],oc:['#2a9d8f','#228b7e'],an:['#9fb4c7','#8aa0b5']};
const REG=WORLD.regions,N=REG.length,IDX={};REG.forEach((r,i)=>IDX[r.id]=i);
const ADJ=REG.map(r=>r.adj.map(a=>IDX[a]));
const contShade={};REG.forEach((r,i)=>{contShade[r.cont]=(contShade[r.cont]||0);r.shade=contShade[r.cont]++%2});
const CONT_IDS={};REG.forEach((r,i)=>(CONT_IDS[r.cont]=CONT_IDS[r.cont]||[]).push(i));
let lang=localStorage.getItem('mw_lang')||'ar',S=null,cfg={bots:2,level:'medium'},zoomPct=220;
let NET=null,myUid='me',seats=[],gen=0,busy=false,pending=null,handled=0,PICKMS=25000;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kind=p=>{const q=seats[p];if(q.type==='bot')return'bot';if(q.uid===myUid)return'local';return NET&&NET.present(q.uid)?'remote':'bot'};
const $=document.getElementById('app'),t=k=>I18N[lang][k];
const sleep=ms=>{const g=gen;return new Promise((r,j)=>setTimeout(()=>g===gen?r():j('abort'),ms))};
const rn=i=>lang==='ar'?REG[i].ar:REG[i].en, rs=i=>lang==='ar'?REG[i].sar:REG[i].sen;
function setLang(l,keep){lang=l;if(!keep)localStorage.setItem('mw_lang',l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}
const name=p=>{const q=seats[p];return q.type==='bot'?t('bot')+' '+p:(NET?q.name:(p===0?t('you'):q.name))};
const count=p=>S.owner.filter(o=>o===p).length;
function score(p){let s=count(p);for(const c in CONT_IDS){const ids=CONT_IDS[c];if(ids.length>1&&ids.every(i=>S.owner[i]===p))s+=BONUS}return s}
function bonusOf(p){let b=0;for(const c in CONT_IDS){const ids=CONT_IDS[c];if(ids.length>1&&ids.every(i=>S.owner[i]===p))b++}return b}
function flagQ(){const F=window.FLAGS;if(!F||F.length<4)return null;const a=F[Math.floor(Math.random()*F.length)];const opts=[a];
  while(opts.length<4){const b=F[Math.floor(Math.random()*F.length)];if(!opts.includes(b))opts.push(b)}
  opts.sort(()=>Math.random()-.5);
  return{category:'flags',q:t('flagQ'),img:a.img,options:opts.map(o=>lang==='ar'?o.ar:o.en),answer:opts.indexOf(a)}}
function pickQ(){if(Math.random()<1/7){const fq=flagQ();if(fq)return fq}const pool=QUESTIONS[lang];if(!S.deck||!S.deck.length)S.deck=pool.map((_,i)=>i).sort(()=>Math.random()-.5);return pool[S.deck.pop()]}
function menu(){
  gen++;NET=null;busy=false;pending=null;myUid='me';lang=localStorage.getItem('mw_lang')||'ar';setLang(lang);if(window.MWOnline&&MWOnline.close)MWOnline.close();
  const b=n=>`<button class="${cfg.bots===n?'on':'sec'}" data-b="${n}">${n}</button>`;
  const l=k=>`<button class="${cfg.level===k?'on':'sec'}" data-l="${k}">${t(k)}</button>`;
  $.innerHTML=`<h1>⚔️ ${t('title')}</h1><div class="card"><div>${t('bots')}</div><div class="row">${b(1)}${b(2)}${b(3)}</div>
  <div style="margin-top:10px">${t('level')}</div><div class="row">${l('easy')}${l('medium')}${l('hard')}</div></div>
  <button id="go">${t('start')}</button><button id="on" class="sec">${t('online')}</button><button class="sec" id="lg">${t('lang')}</button>`;
  $.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{cfg.bots=+x.dataset.b;menu()});
  $.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{cfg.level=x.dataset.l;menu()});
  document.getElementById('go').onclick=()=>start();
  document.getElementById('on').onclick=openOnline;
  document.getElementById('lg').onclick=()=>{setLang(lang==='ar'?'en':'ar');menu()};
}
function openOnline(){
  const go=()=>MWOnline.open();
  if(window.MWOnline)return go();
  const sc=document.createElement('script');sc.src='online.js';sc.onload=go;sc.onerror=()=>alert('online.js missing');document.head.appendChild(sc);
}
function start(){
  gen++;NET=null;myUid='me';
  seats=[{type:'human',uid:'me'}];for(let i=0;i<cfg.bots;i++)seats.push({type:'bot'});
  const np=seats.length;
  S={g:gen,np,acc:LEVELS[cfg.level],owner:Array(N).fill(-1),hp:Array(N).fill(1),cap:Array(N).fill(false),msg:'',round:0,phase:1,deck:null,ok:null};
  loop();
}
// ---- drawing ----
function fillOf(i){const o=S.owner[i];return o>=0?COLORS[o]:CONT_BASE[REG[i].cont][REG[i].shade]}
let lastPub='';
function pushState(){const snap={owner:S.owner,hp:S.hp,cap:S.cap,round:S.round,phase:S.phase,msg:S.msg||'',final:!!S.final};const j=JSON.stringify(snap);if(j===lastPub)return;lastPub=j;try{NET.publish(snap)}catch(e){}}
function draw(extra='',onPick=null){
  if(!S||S.g!==gen)return;
  if(NET&&NET.host)pushState();
  const old=document.querySelector('.mapwrap'),sl=old?old.scrollLeft:null;
  const sel=S.ok||[];
  const base=REG.map((r,i)=>sel.includes(i)?'':`<path d="${r.path}" fill="${fillOf(i)}" stroke="${fillOf(i)}"/>`).join('');
  const top=sel.map(i=>`<path class="sel" data-i="${i}" d="${REG[i].path}" fill="${fillOf(i)}"/><circle class="hit" data-i="${i}" cx="${REG[i].cx}" cy="${REG[i].cy}" r="5"/>`).join('');
  const labels=REG.map((r,i)=>`<text class="lbl" x="${r.cx}" y="${r.cy}">${S.cap[i]?'★ ':''}${rs(i)}${S.hp[i]>1?' ♥♥':''}</text>`).join('');
  const sc=[...Array(S.np).keys()].map(p=>`<span class="pill" style="background:${COLORS[p]}">${esc(name(p))}: ${score(p)}</span>`).join('');
  const ph=S.phase===1?t('phase1'):S.phase===2?t('phase2'):t('phase3')+' · '+t('round')+' '+S.round+'/'+WAR_ROUNDS;
  const chips=sel.length?`<div class="chips">${sel.map(i=>`<button class="sec" data-i="${i}">${rn(i)}</button>`).join('')}</div>`:'';
  $.innerHTML=`<div class="bar"><b>${ph}</b><span class="zoom">${NET?`<button class="sec" id="lv">${t('leave')}</button>`:''}${t('zoom')}<button class="sec" data-z="-1">−</button><button class="sec" data-z="1">+</button></span></div><div class="bar">${sc}</div>
  <div class="mapwrap" dir="ltr"><svg viewBox="0 0 ${WORLD.w} ${WORLD.h}" style="width:${zoomPct}%">${base}${top}${labels}</svg></div>${chips}<div class="msg">${esc(S.msg||'')}</div><div id="ex">${extra}</div>`;
  const w=document.querySelector('.mapwrap');
  w.scrollLeft=sl!==null?sl:Math.max(0,w.scrollWidth*.56-w.clientWidth/2);
  $.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{zoomPct=Math.max(100,Math.min(500,zoomPct+(+b.dataset.z)*80));draw(extra,onPick)});
  const lv=document.getElementById('lv');if(lv)lv.onclick=()=>{if(confirm(t('leave')+'?'))leaveGame()};
  if(onPick)$.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>onPick(+e.dataset.i));
}
function leaveGame(){const n=NET;gen++;NET=null;if(n&&n.leave)n.leave();menu()}
// choose a region (or skip). Online: times out to a random pick (or skip).
const choose=(ids,hint,skip)=>new Promise(res=>{
  S.ok=ids;let done=false,tm=null;
  const fin=i=>{if(done)return;done=true;clearTimeout(tm);S.ok=null;res(i)};
  draw((hint?`<div class="card">${esc(hint)}</div>`:'')+(skip?`<button class="sec" id="sk">${t('skip')}</button>`:''),fin);
  const sk=document.getElementById('sk');if(sk)sk.onclick=()=>fin(-1);
  if(NET)tm=setTimeout(()=>fin(skip?-1:ids[Math.floor(Math.random()*ids.length)]),PICKMS);
});
// q has .answer for local/host play; without it (client side) returns the chosen index only.
function ask(q){
  return new Promise(res=>{
    const m=document.createElement('div');m.className='card';
    m.innerHTML=`<div class="cat">${t('cats')[q.category]}</div><div class="tbar"><i></i></div><div class="tnum"></div><p>${esc(q.q)}</p>${q.img&&/^data:image\//.test(q.img)?`<img class="flagimg" src="${q.img}" alt="">`:''}${q.options.map((o,i)=>`<button class="opt" data-o="${i}">${esc(o)}</button>`).join('')}`;
    document.getElementById('ex').appendChild(m);
    const all=m.querySelectorAll('.opt'),bar=m.querySelector('.tbar i'),num=m.querySelector('.tnum');
    let done=false;const end=Date.now()+QTIME*1000;
    const tick=()=>{const left=Math.max(0,end-Date.now());bar.style.width=(left/(QTIME*1000)*100)+'%';bar.classList.toggle('low',left<5000);num.textContent=Math.ceil(left/1000)+' '+t('sec');if(left<=0&&!done)finish(-1)};
    const timer=setInterval(tick,100);tick();
    async function finish(i){
      if(done)return;done=true;clearInterval(timer);all.forEach(x=>x.disabled=true);
      if(q.answer==null){if(i>=0)all[i].classList.add('sel');else num.textContent=t('timeUp');await sleep(600);res(i);return}
      if(i>=0)all[i].classList.add(i===q.answer?'right':'wrong');else num.textContent=t('timeUp');
      all[q.answer].classList.add('right');
      await sleep(i>=0?900:1400);res(i)}
    all.forEach(b=>b.onclick=()=>finish(+b.dataset.o));
    m.scrollIntoView({block:'nearest'});
  });
}
// ---- rules ----
const botAnswers=()=>Math.random()<S.acc;
const freeRegions=()=>S.owner.map((o,i)=>o<0?i:-1).filter(i=>i>=0);
function claimable(p){const f=freeRegions(),near=f.filter(i=>ADJ[i].some(a=>S.owner[a]===p));return near.length?near:f}
function targets(p){const s=new Set();S.owner.forEach((o,i)=>{if(o===p)ADJ[i].forEach(a=>{if(S.owner[a]>=0&&S.owner[a]!==p)s.add(a)})});return [...s]}
function resolve(att,i,aRight,dRight){
  if(aRight&&!dRight){S.hp[i]--;if(S.hp[i]<=0){S.owner[i]=att;S.hp[i]=1;S.cap[i]=false;return 'cap'}return 'hit'}
  return 'held';
}
function botCapital(p){
  const free=freeRegions(),far=free.filter(i=>!S.owner.some((o,j)=>o>=0&&S.cap[j]&&(j===i||ADJ[i].includes(j))));
  const pool=far.length?far:free;const i=pool[Math.floor(Math.random()*pool.length)];S.owner[i]=p;S.hp[i]=2;S.cap[i]=true;
}
const turnMsg=(p,txt)=>NET?`${t('turnOf')} ${name(p)}`:txt;
// returns true if seat p answers a question correctly (bot = dice, local = UI, remote = over the network)
async function answerFor(p,msg){
  const k=kind(p);if(k==='bot')return botAnswers();
  const q=pickQ();
  if(msg!==undefined)S.msg=msg;
  draw();
  if(k==='local')return (await ask(q))===q.answer;
  const strip={category:q.category,q:q.q,options:q.options};if(q.img)strip.img=q.img;
  const r=await NET.request(seats[p].uid,{type:'q',q:strip},QTIME*1000+3500);
  return !!r&&r.c===q.answer;
}
// pick a region for seat p (local UI or remote); returns index or -1 (skip)
async function pickFor(p,ids,hintKey,skip){
  const k=kind(p);
  if(k==='bot')return skip?-1:ids[Math.floor(Math.random()*ids.length)];
  S.msg=turnMsg(p,t(hintKey));
  if(k==='local')return choose(ids,t(hintKey),skip);
  draw();
  const r=await NET.request(seats[p].uid,{type:'pick',ids,skip:!!skip,hint:hintKey},PICKMS+3500);
  const c=r&&typeof r.c==='number'?r.c:null;
  if(c!==null&&ids.includes(c))return c;
  if(c===-1&&skip)return -1;
  return skip?-1:ids[Math.floor(Math.random()*ids.length)];
}
async function claimTurn(p){
  if(!freeRegions().length)return;
  if(kind(p)==='bot'){
    if(botAnswers()){const pool=claimable(p),i=pool[Math.floor(Math.random()*pool.length)];S.owner[i]=p;S.hp[i]=1;S.cap[i]=false;S.msg=`${name(p)} ${t('botClaim')} ${rn(i)}`}
    else S.msg=`${name(p)}: ${t('wrongA')}`;
    return;
  }
  const right=await answerFor(p,turnMsg(p,t('claimTurn')));
  if(!freeRegions().length)return;
  if(right){const i=await pickFor(p,claimable(p),'claim',false);S.owner[i]=p;S.hp[i]=1;S.cap[i]=false;S.msg=NET?`${name(p)} ${t('botClaim')} ${rn(i)}`:''}
  else S.msg=NET?`${name(p)}: ${t('wrongA')}`:t('wrongA');
}
async function fight(att,i){
  const def=S.owner[i],ak=kind(att);
  if(ak==='bot'&&kind(def)!=='bot'){S.msg=`${name(att)} ${t('botAtk')} ${rn(i)}`;draw()}
  const a=ak==='bot'?botAnswers():await answerFor(att,turnMsg(att,t('claimTurn')));
  const d=await answerFor(def,`${name(att)} ${t('botAtk')} ${rn(i)} · ${t('defend')}: ${name(def)}`);
  const r=resolve(att,i,a,d);
  if(!NET&&ak==='local')S.msg=`${rn(i)}: `+(r==='cap'?t('captured'):r==='hit'?t('hit'):t('held'));
  else S.msg=`${name(att)} ${t('botAtk')} ${rn(i)} (${name(def)}) ${r==='cap'?t('botWon'):r==='hit'?t('hit'):t('botLost')}`;
}
async function attackTurn(p){
  const tg=targets(p);if(!tg.length)return;
  if(kind(p)==='bot'){
    const weak=tg.filter(i=>S.hp[i]===1),pool=weak.length?weak:tg;
    return fight(p,pool[Math.floor(Math.random()*pool.length)]);
  }
  const i=await pickFor(p,tg,'attack',true);
  S.msg='';if(i<0)return;
  draw();await fight(p,i);
}
const alive=()=>[...Array(S.np).keys()].filter(p=>count(p)>0);
const over=()=>alive().length<=1||!alive().some(p=>seats[p].type!=='bot');
function finalHTML(){
  const sc=[...Array(S.np).keys()].map(p=>[p,score(p),count(p),bonusOf(p)]).sort((a,b)=>b[1]-a[1]);
  const rows=sc.map(([p,s,c,b])=>`<div class="bar"><span class="pill" style="background:${COLORS[p]}">${esc(name(p))}</span><span>${c} ${t('regions')}${b?` + ${b}× ${t('bonus')} (+${b*BONUS})`:''} = <b>${s}</b> ${t('pts')}</span></div>`).join('');
  return `<div class="card"><h2>🏆 ${t('win')}: ${esc(name(sc[0][0]))}</h2>${rows}</div><button id="ag">${t('again')}</button>`;
}
function showFinal(){
  S.final=true;S.msg='';draw(finalHTML());
  const ag=document.getElementById('ag');if(ag)ag.onclick=()=>{const n=NET;if(n&&n.leave)n.leave();menu()};
}
async function loop(){
  const G=gen;
  try{
  S.phase=1;
  const humans=[...Array(S.np).keys()].filter(p=>seats[p].type!=='bot');
  for(const p of humans){
    const ids=NET?freeRegions():[...Array(N).keys()];
    const c=await pickFor(p,ids,'placeCap',false);S.owner[c]=p;S.hp[c]=2;S.cap[c]=true;S.msg='';draw();
  }
  for(let p=0;p<S.np;p++)if(seats[p].type==='bot')botCapital(p);
  S.phase=2;S.msg='';draw();await sleep(500);
  while(freeRegions().length){
    for(let p=0;p<S.np&&freeRegions().length;p++){
      await claimTurn(p);draw();await sleep(kind(p)==='bot'?700:500);
    }
  }
  S.phase=3;
  for(S.round=1;S.round<=WAR_ROUNDS;S.round++){
    S.msg='';draw();
    for(let p=0;p<S.np;p++){
      if(over())break;
      if(count(p)>0){const bot=kind(p)==='bot';await attackTurn(p);draw();await sleep(bot?900:600)}
    }
    if(over())break;
  }
  showFinal();
  }catch(e){if(e!=='abort')console.error(e)}
}
// ---- online hooks (online.js calls these) ----
function hostGame(sts,net,level){
  gen++;NET=net;myUid=net.uid;seats=sts;if(level)cfg.level=level;busy=false;pending=null;lastPub='';
  S={g:gen,np:seats.length,acc:LEVELS[cfg.level],owner:Array(N).fill(-1),hp:Array(N).fill(1),cap:Array(N).fill(false),msg:'',round:0,phase:1,deck:null,ok:null};
  return loop();
}
function clientGame(sts,net){
  gen++;NET=net;myUid=net.uid;seats=sts;busy=false;pending=null;handled=0;
  S={g:gen,np:seats.length,acc:.5,owner:Array(N).fill(-1),hp:Array(N).fill(1),cap:Array(N).fill(false),msg:'',round:0,phase:1,ok:null};
  draw();
}
function applySnap(sn){
  if(!S||!NET||NET.host)return;
  S.owner=Array.from({length:N},(_,i)=>sn.owner&&sn.owner[i]!=null?sn.owner[i]:-1);
  S.hp=Array.from({length:N},(_,i)=>sn.hp&&sn.hp[i]!=null?sn.hp[i]:1);
  S.cap=Array.from({length:N},(_,i)=>!!(sn.cap&&sn.cap[i]));
  S.round=sn.round||0;S.phase=sn.phase||1;S.msg=String(sn.msg||'').slice(0,300);S.final=!!sn.final;
  if(S.final)showFinalClient();else draw();
}
function showFinalClient(){draw(finalHTML());const ag=document.getElementById('ag');if(ag)ag.onclick=()=>{const n=NET;if(n&&n.leave)n.leave();menu()}}
function onState(sn){if(!sn)return;if(busy){pending=sn;return}applySnap(sn)}
async function onTurn(turn){
  if(!turn||!NET||NET.host||turn.uid!==myUid||handled===turn.id)return;
  handled=turn.id;busy=true;const G=gen;
  try{
    let c;
    if(turn.type==='q'){S.msg='';draw();c=await ask(turn.q)}
    else{const ids=Array.from(turn.ids||[]);c=await choose(ids,t(turn.hint),!!turn.skip)}
    if(G!==gen)return;
    NET.respond(turn.id,{c});
  }catch(e){if(e!=='abort')console.error(e)}
  finally{if(G===gen){busy=false;S.ok=null;if(pending){const p=pending;pending=null;applySnap(p)}else draw()}}
}
window.MW={$,t,esc,menu,hostGame,clientGame,onState,onTurn,leaveGame,setLang,getLang:()=>lang,getCfg:()=>cfg,isActive:()=>!!S&&S.g===gen&&!!NET};
menu();
