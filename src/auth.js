// Mind Wars accounts (v0.9.14): play as a guest, or sign in with email + password.
// Free Firebase Auth on the Spark plan. Loaded before game.js.
// Nothing here touches the network until the player actually signs in or opens online play.
(function(){
const I=window.I18N;
Object.assign(I.ar,{
au_welcome:"ابدأ كضيف على طول، أو اعمل حساب يفضل معاك.",
au_guest:"العب كضيف",
au_signin:"تسجيل الدخول",
au_have:"عندي حساب",
au_new:"حساب جديد",
au_email:"الإيميل",
au_pass:"كلمة السر",
au_name:"اسمك في اللعبة",
au_go:"دخول",
au_create:"إنشاء الحساب",
au_forgot:"نسيت كلمة السر؟",
au_sent:"بعتنالك إيميل فيه رابط تغيير كلمة السر. بص في الـ Spam كمان.",
au_guestNote:"كضيف: تقدمك محفوظ على الجهاز ده بس.",
au_accNote:"بحساب: تقدمك معاك على أي جهاز.",
au_signedAs:"مسجل دخول",
au_signout:"خروج",
au_logoutSure:"تخرج من الحساب؟ تقدمك على الحساب هيفضل محفوظ.",
au_badEmail:"الإيميل مش مكتوب صح",
au_shortPass:"كلمة السر ٦ حروف على الأقل",
au_wrongPass:"الإيميل أو كلمة السر غلط",
au_usedEmail:"الإيميل ده متسجل قبل كده، جرّب تدخل بيه",
au_existsWrongPass:"الإيميل ده متسجل قبل كده وكلمة السر مش مطابقة. اكتب كلمة السر الصح أو جرّب \"نسيت كلمة السر\"",
au_weakPass:"كلمة السر ضعيفة، خليها ٦ حروف على الأقل",
au_many:"محاولات كتير، استنى شوية وجرب تاني",
au_needNet:"محتاج نت عشان تسجل دخول. تقدر تلعب كضيف دلوقتي",
au_noCfg:"إعدادات Firebase مش موجودة، فالتسجيل مش شغال دلوقتي",
au_off:"التسجيل مقفول دلوقتي. تقدر تلعب كضيف",
au_err:"حصل خطأ، جرب تاني",
au_busy:"لحظة…",
au_back:"رجوع",
au_nameFirst:"اكتب اسمك في اللعبة الأول",
au_statsAcc:"تقدمك محفوظ على حسابك وبيتزامن مع أي جهاز",
au_statsGuest:"تقدمك محفوظ على الجهاز ده بس. سجل دخول عشان يفضل معاك على أي موبايل",
au_profile:"الملف الشخصي",
au_gender:"النوع",
au_male:"ذكر",
au_female:"أنثى",
au_country:"البلد",
au_avatar:"الصورة الرمزية",
au_noCountry:"بدون بلد",
au_save:"حفظ",
au_saved:"تم الحفظ",
au_changePass:"تغيير كلمة السر",
au_pickGender:"اختار النوع الأول",
au_shortName:"الاسم لازم حرفين على الأقل",
au_showNote:"الاسم والعلم وأيقونة النوع بيظهروا للاعبين التانيين في الغرف. الإيميل محدش بيشوفه.",
au_guestProfNote:"بياناتك محفوظة على الجهاز ده بس. سجل دخول عشان تفضل معاك على أي موبايل.",
au_mailSent:"بعتنالك إيميل فيه رابط تغيير كلمة السر. بص في الـ Spam كمان."
});
Object.assign(I.en,{
au_welcome:"Start as a guest right away, or make an account that stays with you.",
au_guest:"Play as guest",
au_signin:"Sign in",
au_have:"I have an account",
au_new:"New account",
au_email:"Email",
au_pass:"Password",
au_name:"Your game name",
au_go:"Sign in",
au_create:"Create account",
au_forgot:"Forgot your password?",
au_sent:"We sent you an email with a link to change your password. Check Spam too.",
au_guestNote:"As a guest: your progress stays on this device only.",
au_accNote:"With an account: your progress follows you on any device.",
au_signedAs:"Signed in",
au_signout:"Sign out",
au_logoutSure:"Sign out? Your progress stays saved on the account.",
au_badEmail:"That email does not look right",
au_shortPass:"Password must be at least 6 characters",
au_wrongPass:"Wrong email or password",
au_usedEmail:"That email already has an account, try signing in",
au_existsWrongPass:"That email already has an account and the password does not match. Type the right password or use \"Forgot your password?\"",
au_weakPass:"Password too weak, use at least 6 characters",
au_many:"Too many attempts, wait a bit and try again",
au_needNet:"Signing in needs internet. You can still play as a guest",
au_noCfg:"Firebase config is missing, so sign-in is off right now",
au_off:"Sign-in is switched off right now. You can play as a guest",
au_err:"Something went wrong, try again",
au_busy:"One moment…",
au_back:"Back",
au_nameFirst:"Type your game name first",
au_statsAcc:"Your progress is saved on your account and syncs to any device",
au_statsGuest:"Your progress is saved on this device only. Sign in to keep it on any phone",
au_profile:"Profile",
au_gender:"Gender",
au_male:"Male",
au_female:"Female",
au_country:"Country",
au_avatar:"Avatar",
au_noCountry:"No country",
au_save:"Save",
au_saved:"Saved",
au_changePass:"Change password",
au_pickGender:"Pick a gender first",
au_shortName:"Name must be at least 2 characters",
au_showNote:"Your name, flag and gender icon are shown to other players in rooms. Nobody sees your email.",
au_guestProfNote:"This is saved on this device only. Sign in to keep it on any phone.",
au_mailSent:"We sent you an email with a link to change your password. Check Spam too."
});
const ACK='mw_acct',ENT='mw_entered',NK='mw_name';
const AU_CSS=`
.au input{width:100%;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--cardA);color:var(--fg);font:inherit;margin:4px 0 10px}
.au input:focus{outline:2px solid var(--acc)}
.au-hero{text-align:center;margin:34px 0 10px}
.au-logo{font-size:64px;line-height:1}
.au-sub{opacity:.85;font-size:14px;margin:8px auto 0;max-width:320px}
.au-note{font-size:12px;opacity:.65;text-align:center;margin-top:10px}
.au-msg{min-height:20px;font-size:13px;color:var(--acc);text-align:center;margin:2px 0 6px}
.au-row{display:flex;align-items:center;gap:10px;justify-content:space-between}
.au-who{font-weight:700;font-size:15px}
.au-em{font-size:12px;opacity:.7;direction:ltr;text-align:start;word-break:break-all}
.au-row .au-mini{width:auto;margin:0;padding:8px 14px;font-size:13px}
.au-tag{font-size:12px;opacity:.65;text-align:center;margin:4px 0 10px}
.au-who-btn{background:none;border:0;padding:0;margin:0;text-align:start;color:inherit;width:auto;flex:1;box-shadow:none}
.pf-sel{width:100%;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--cardA);color:var(--fg);font:inherit;margin:4px 0 10px}
.avw{display:inline-flex;vertical-align:-4px;margin:0 4px;border-radius:50%;box-shadow:0 0 0 1px #0003;overflow:hidden;background:#0001}
.av{display:block}
.avgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:6px 0 12px}
.avgrid button{background:none;border:2px solid transparent;border-radius:50%;padding:0;margin:0;box-shadow:none;width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center}
.avgrid button.on{border-color:var(--accL);background:#ffffff14}
.avgrid .av{width:100%;height:auto}
.flg{width:16px;height:11px;object-fit:cover;border-radius:2px;vertical-align:-1px;margin:0 3px;box-shadow:0 0 0 1px #0003}
.gi{font-weight:700;font-size:12px;opacity:.9;margin:0 4px}
`;
let SDK=null,LOADING=null;
const app=()=>document.getElementById('app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=k=>{try{if(window.MW&&MW.t)return MW.t(k)}catch(e){}const l=(document.documentElement.lang==='en')?'en':'ar';return (I[l]&&I[l][k])||k};
function acct(){try{const a=JSON.parse(localStorage.getItem(ACK)||'null');return a&&a.uid?a:null}catch(e){return null}}
function setAcct(a){try{localStorage.setItem(ACK,JSON.stringify(a))}catch(e){}}
function delAcct(){try{localStorage.removeItem(ACK)}catch(e){}}
const nm=()=>{try{return (localStorage.getItem(NK)||'').trim().slice(0,20)}catch(e){return''}};
const setNm=n=>{try{if(n)localStorage.setItem(NK,String(n).trim().slice(0,20))}catch(e){}};
const entered=()=>{try{return localStorage.getItem(ENT)==='1'}catch(e){return false}};
const setEntered=()=>{try{localStorage.setItem(ENT,'1')}catch(e){}};
function style(){if(document.getElementById('aucss'))return;const s=document.createElement('style');s.id='aucss';s.textContent=AU_CSS;document.head.appendChild(s)}
function say(m){const el=document.getElementById('auM');if(el)el.textContent=m}
// --- Firebase SDK, loaded once and shared with online.js ---
async function sdk(){
  if(SDK)return SDK;
  if(LOADING)return LOADING;
  LOADING=(async()=>{
    if(!window.FIREBASE_CONFIG){
      await new Promise(r=>{const s=document.createElement('script');s.src='firebase-config.js?'+Date.now();s.onload=r;s.onerror=r;document.head.appendChild(s)});
    }
    const c=window.FIREBASE_CONFIG;
    if(!c||!c.apiKey||!c.databaseURL)throw new Error('cfg');
    const base='https://www.gstatic.com/firebasejs/13.4.0/';
    const [A,D,U]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-database.js'),import(base+'firebase-auth.js')]);
    const app1=(A.getApps&&A.getApps().length)?A.getApp():A.initializeApp(c);
    const auth=U.getAuth(app1),db=D.getDatabase(app1);
    SDK={A,D,U,app:app1,auth,db};
    return SDK;
  })();
  try{return await LOADING}catch(e){LOADING=null;throw e}
}
// Same shape online.js already uses, so both share one Firebase session and one uid.
async function fbApi(){
  const s=await sdk(),{auth,db,D,U}=s;
  if(!auth.currentUser)await U.signInAnonymously(auth);
  const R=p=>D.ref(db,p);
  return {auth,
    get uid(){return auth.currentUser&&auth.currentUser.uid},
    get:async p=>(await D.get(R(p))).val(),
    set:(p,v)=>D.set(R(p),v),
    on:(p,cb,lim)=>D.onValue(lim?D.query(R(p),D.limitToLast(lim)):R(p),sn=>cb(sn.val())),
    push:(p,v)=>D.push(R(p),v),
    remove:p=>D.remove(R(p)),
    dropOnDisconnect:p=>D.onDisconnect(R(p)).remove(),
    now:()=>Date.now()};
}
// --- screens ---
function entry(){
  style();
  app().innerHTML=`<div class="au"><div class="au-hero"><div class="au-logo">⚔️</div><h1 style="margin:6px 0">${esc(t('title'))}</h1><div class="au-sub">${t('au_welcome')}</div></div>
  <button id="aug">${t('au_guest')}</button>
  <button class="sec" id="aus">${t('au_signin')}</button>
  <div class="au-note">${t('au_guestNote')}</div></div>`;
  document.getElementById('aug').onclick=()=>{setEntered();MW.menu()};
  document.getElementById('aus').onclick=()=>form('in');
}
function form(mode,msg){
  style();
  const up=mode==='up';
  app().innerHTML=`<h1>${up?t('au_new'):t('au_signin')}</h1><div class="card au">
  ${up?`<div>${t('au_name')}</div><input id="auN" maxlength="20" autocomplete="nickname" value="${esc(nm())}">`:''}
  <div>${t('au_email')}</div><input id="auE" type="email" inputmode="email" autocomplete="email" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false">
  <div>${t('au_pass')}</div><input id="auP" type="password" dir="ltr" autocomplete="${up?'new-password':'current-password'}">
  <div class="au-msg" id="auM">${esc(msg||'')}</div>
  <button id="auGo">${up?t('au_create'):t('au_go')}</button>
  ${up?'':`<button class="sec" id="auF">${t('au_forgot')}</button>`}
  <button class="sec" id="auT">${up?t('au_have'):t('au_new')}</button></div>
  <button class="sec" id="auB">${t('au_back')}</button>`;
  const val=id=>{const e=document.getElementById(id);return e?(e.value||''):''};
  document.getElementById('auB').onclick=()=>{if(entered())MW.menu();else entry()};
  document.getElementById('auT').onclick=()=>form(up?'in':'up');
  const go=document.getElementById('auGo');
  go.onclick=async()=>{
    const e=val('auE').trim().toLowerCase(),p=val('auP'),n=val('auN').trim().slice(0,20);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return say(t('au_badEmail'));
    if(p.length<6)return say(t('au_shortPass'));
    if(up&&!n)return say(t('au_nameFirst'));
    go.disabled=true;say(t('au_busy'));
    try{
      if(up)await signUp(e,p,n);else await signIn(e,p);
    }catch(err){
      go.disabled=false;
      say(errMsg(err));
      try{console.error('auth',err&&err.code,err&&err.message)}catch(x){}
    }
  };
  const f=document.getElementById('auF');
  if(f)f.onclick=async()=>{
    const e=val('auE').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return say(t('au_badEmail'));
    say(t('au_busy'));
    try{const {U,auth}=await sdk();await U.sendPasswordResetEmail(auth,e);say(t('au_sent'))}
    catch(err){say(errMsg(err))}
  };
}
function errMsg(err){
  const c=(err&&err.code)||'';
  if(c==='cfg')return t('au_noCfg');
  if(c==='auth/invalid-email')return t('au_badEmail');
  if(c==='auth/weak-password')return t('au_weakPass');
  if(c==='auth/email-already-in-use')return t('au_usedEmail');
  if(c==='auth/wrong-password'||c==='auth/invalid-credential'||c==='auth/user-not-found')return t('au_wrongPass');
  if(c==='auth/too-many-requests')return t('au_many');
  if(c==='auth/network-request-failed')return t('au_needNet');
  if(c==='auth/operation-not-allowed')return t('au_off');
  if(c==='auth/exists-wrong-pass')return t('au_existsWrongPass');
  return t('au_err');
}
// --- auth actions ---
async function signUp(email,pass,name){
  const {U,auth}=await sdk();
  if(!auth.currentUser){try{await U.signInAnonymously(auth)}catch(e){}}
  let user=null;
  if(auth.currentUser&&auth.currentUser.isAnonymous){
    try{
      const r=await U.linkWithCredential(auth.currentUser,U.EmailAuthProvider.credential(email,pass));
      user=r.user;
    }catch(e){
      const c=(e&&e.code)||'';
      if(c==='auth/email-already-in-use'||c==='auth/credential-already-in-use'){
        // That email is already an account: sign into it instead of failing.
        try{const r=await U.signInWithEmailAndPassword(auth,email,pass);user=r.user}
        catch(e2){
          const c2=(e2&&e2.code)||'';
          if(c2==='auth/wrong-password'||c2==='auth/invalid-credential'||c2==='auth/user-not-found')throw{code:'auth/exists-wrong-pass'};
          throw e2;
        }
      }else if(c==='auth/provider-already-linked'){user=auth.currentUser}
      else throw e;
    }
  }else{
    const r=await U.createUserWithEmailAndPassword(auth,email,pass);
    user=r.user;
  }
  if(name&&user){try{await U.updateProfile(user,{displayName:name})}catch(e){}}
  done(user,email,name);
}
async function signIn(email,pass){
  const {U,auth}=await sdk();
  const r=await U.signInWithEmailAndPassword(auth,email,pass);
  done(r.user,email,'');
}
function done(user,email,name){
  if(!user)return;
  const a={uid:user.uid,email:String(user.email||email||''),name:String(name||user.displayName||nm()||'').slice(0,20),t:Date.now()};
  setAcct(a);setEntered();setNm(a.name);
  try{if(window.MWAuth&&MWAuth.pull)MWAuth.pull().catch(()=>{})}catch(e){}
  try{if(window.MW&&MW.menu)MW.menu()}catch(e){}
}
async function out(){
  try{const {U,auth}=await sdk();await U.signOut(auth)}catch(e){}
  delAcct();setEntered();
  try{MW.menu()}catch(e){}
}
// --- progress saved on the account ---
const SK='mw_stats';
let SYNC={ok:null,at:0,err:''};
const num=v=>{const n=+v;return isFinite(n)?n:0};
function readStats(){try{const v=JSON.parse(localStorage.getItem(SK)||'{}');return v&&typeof v==='object'?v:{}}catch(e){return{}}}
function writeStats(s){try{localStorage.setItem(SK,JSON.stringify(s))}catch(e){}}
// Merge rule: the best of each number and the union of achievements, never a sum, so nothing is lost or double counted.
function mergeStats(a,b){
  a=a||{};b=b||{};
  const o={games:0,wins:0,q:0,right:0,cat:{},daily:null,best:0};
  ['games','wins','q','right','best','run'].forEach(k=>{if(a[k]!==undefined||b[k]!==undefined)o[k]=Math.max(num(a[k]),num(b[k]))});
  const ca=a.cat||{},cb=b.cat||{};
  Object.keys(Object.assign({},ca,cb)).forEach(k=>{
    const x=ca[k]||[0,0],y=cb[k]||[0,0];
    o.cat[k]=[Math.max(num(x[0]),num(y[0])),Math.max(num(x[1]),num(y[1]))];
  });
  const aa=a.ach||{},ab=b.ach||{};
  if(Object.keys(aa).length||Object.keys(ab).length){
    o.ach={};
    Object.keys(ab).forEach(k=>{o.ach[k]=ab[k]});
    Object.keys(aa).forEach(k=>{o.ach[k]=o.ach[k]?(Math.min(num(o.ach[k]),num(aa[k]))||o.ach[k]):aa[k]});
  }
  const da=a.daily,db=b.daily;
  o.daily=(da&&db)?(String(db.date||'')>String(da.date||'')?db:da):(da||db||null);
  if(o.daily)o.daily=Object.assign({},o.daily,{streak:Math.max(num(da&&da.streak),num(db&&db.streak))||num(o.daily.streak)});
  return o;
}
async function pull(){
  const a=acct();if(!a)return null;
  try{
    const api=await fbApi(),uid=api.uid;
    if(!uid)return null;
    const remote=(await api.get('users/'+uid))||{};
    const merged=mergeStats(readStats(),remote.stats||{});
    writeStats(merged);
    await api.set('users/'+uid+'/stats',merged);
    const nm2=a.name||remote.name||'';
    if(!a.name&&remote.name){a.name=String(remote.name).slice(0,20);setAcct(a);setNm(a.name);try{MW.menu()}catch(e){}}
    if(nm2)await api.set('users/'+uid+'/name',String(nm2).slice(0,20));
    const rp=remote.profile||{},lp=prof();
    const g=(rp.g==='m'||rp.g==='f')?rp.g:lp.g;
    const c=(typeof rp.c==='string'&&rp.c)?rp.c:lp.c;
    const ra=remote.avatar|0,av=(ra>=1&&ra<=AVN)?ra:(lp.a|0);
    if(g||c||av){
      if((rp.g!==g)||(rp.c!==c)){try{await api.set('users/'+uid+'/profile',{g:g||null,c:c||null})}catch(e2){}}
      if(lp.g!==g||lp.c!==c||(lp.a|0)!==av){setProf({g:g,c:c,a:av});try{if(document.getElementById('go'))MW.menu()}catch(e){}}
    }
    SYNC={ok:true,at:Date.now(),err:''};
    return merged;
  }catch(e){SYNC={ok:false,at:Date.now(),err:(e&&e.code)||'err'};return null}
}
let tmr=null,lastS=null;
function save(s){
  if(!acct())return;
  lastS=s;clearTimeout(tmr);tmr=setTimeout(flush,1500);
}
async function flush(){
  if(!lastS)return;
  const s=lastS;lastS=null;
  try{
    const api=await fbApi();
    if(!api.uid)return;
    await api.set('users/'+api.uid+'/stats',s);
    SYNC={ok:true,at:Date.now(),err:''};
  }catch(e){SYNC={ok:false,at:Date.now(),err:(e&&e.code)||'err'}}
}
// A cached account that no longer has a live session is dropped instead of shown as signed in.
async function verify(){
  const a=acct();if(!a)return;
  try{
    const {auth}=await sdk();
    if(auth.authStateReady)await auth.authStateReady();
    const u=auth.currentUser;
    if(!u||u.isAnonymous){delAcct();try{MW.menu()}catch(e){}return}
    if(u.uid!==a.uid||(u.email&&u.email!==a.email)){
      const na={uid:u.uid,email:u.email||a.email||'',name:String(u.displayName||a.name||'').slice(0,20),t:Date.now()};
      setAcct(na);setNm(na.name);try{MW.menu()}catch(e){}
    }
    await pull();
  }catch(e){}
}
try{window.addEventListener('pagehide',()=>{if(lastS)flush()})}catch(e){}
// --- avatars: 24 drawn faces (no external images) ---
const AV=[
 {bg:'#2f6f8f',sk:'#f0c6a0',sh:'#1f3b52',h:'#22181a',hs:'short'},
 {bg:'#b5473c',sk:'#e6b488',sh:'#5c1f1c',h:'#3a2318',hs:'curly',gl:'round'},
 {bg:'#2e7d5b',sk:'#d8a071',sh:'#17402f',h:'#141013',hs:'buzz',bd:'full'},
 {bg:'#6b4c9a',sk:'#f3d1ae',sh:'#3a2760',h:'#7b3f22',hs:'long'},
 {bg:'#c2703a',sk:'#c98f63',sh:'#6d3a18',h:'#1d1517',hs:'bun'},
 {bg:'#3a6ea5',sk:'#eec39a',sh:'#1e3d5c',h:'#4a2c1a',hs:'wavy',gl:'square'},
 {bg:'#8a3f6b',sk:'#e8bc94',sh:'#4d1f3a',hd:'hijab',hdc:'#2f8f8a'},
 {bg:'#4f7a3a',sk:'#d6a074',sh:'#2a4520',h:'#33231a',hs:'short',bd:'stache'},
 {bg:'#9c3b3b',sk:'#f2c9a3',sh:'#551f1f',hs:'bald',bd:'goatee'},
 {bg:'#2b5f66',sk:'#e1b083',sh:'#153a3e',h:'#17110f',hs:'curly',gl:'round'},
 {bg:'#a8763e',sk:'#f6d6b6',sh:'#5c3c1a',h:'#1a1214',hs:'long'},
 {bg:'#455a8f',sk:'#c58a5c',sh:'#232f52',h:'#120e10',hs:'short',bd:'full'},
 {bg:'#7a4a2f',sk:'#efc79f',sh:'#42240f',hd:'hijab',hdc:'#7d3f6b'},
 {bg:'#356b52',sk:'#dba779',sh:'#1a3a2b',h:'#2a1c14',hs:'buzz',gl:'square'},
 {bg:'#8c5a2b',sk:'#f3cfa9',sh:'#4b2d10',h:'#100c0d',hs:'bun'},
 {bg:'#5a3f7a',sk:'#e5b88d',sh:'#2f2047',h:'#191213',hs:'wavy',bd:'stache'},
 {bg:'#2f7f7a',sk:'#f1cea7',sh:'#164442',h:'#6b3a1f',hs:'short'},
 {bg:'#b04a4a',sk:'#ce9468',sh:'#5e2323',h:'#3b2418',hs:'curly',bd:'goatee'},
 {bg:'#3d6b8c',sk:'#f5d6b5',sh:'#1d3c50',h:'#c99b4a',hs:'long'},
 {bg:'#6d7a33',sk:'#e2b489',sh:'#39400f',hd:'cap',hdc:'#243a5e',h:'#2a1c14',hs:'short'},
 {bg:'#8a4f7a',sk:'#f0c69f',sh:'#4a2140',hd:'hijab',hdc:'#c0607f'},
 {bg:'#4a6b3d',sk:'#d7a175',sh:'#25361d',h:'#1b1416',hs:'buzz',gl:'round'},
 {bg:'#7f3f3f',sk:'#f2cba5',sh:'#451e1e',h:'#d9d9d9',hs:'short',bd:'full'},
 {bg:'#37527a',sk:'#e6ba8f',sh:'#1c2b45',h:'#8a4a24',hs:'bun',gl:'square'}
];
const AVN=AV.length,BOTAV=[9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24];
function avSVG(id,size){
  const A=AV[(((id|0)-1)%AVN+AVN)%AVN]||AV[0],Z=size||18,h=A.h||'#241a16',hd=A.hd||'',hdc=A.hdc||'#333';
  let o='<svg class="av" viewBox="0 0 64 64" width="'+Z+'" height="'+Z+'" aria-hidden="true"><defs><clipPath id="avc"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#avc)">';
  o+='<circle cx="32" cy="32" r="32" fill="'+A.bg+'"/>';
  if(hd==='hijab')o+='<path d="M32 6c-11.8 0-18 8.6-18 20 0 8.8 2 15.8 3.6 22.8h28.8C48 41.8 50 34.8 50 26 50 14.6 43.8 6 32 6z" fill="'+hdc+'"/>';
  if(A.hs==='long')o+='<path d="M17.4 26c-1.8 7.6-1.8 15-.8 21.4h7c-1.6-7.4-1.8-14.4-.6-21.4z" fill="'+h+'"/><path d="M46.6 26c1.8 7.6 1.8 15 .8 21.4h-7c1.6-7.4 1.8-14.4.6-21.4z" fill="'+h+'"/>';
  o+='<rect x="27.4" y="36.5" width="9.2" height="12" rx="3.6" fill="'+A.sk+'"/>';
  o+='<path d="M6 64c0-11.6 11.6-17 26-17s26 5.4 26 17z" fill="'+A.sh+'"/>';
  if(hd!=='hijab')o+='<circle cx="19.6" cy="29.4" r="2.8" fill="'+A.sk+'"/><circle cx="44.4" cy="29.4" r="2.8" fill="'+A.sk+'"/>';
  o+='<ellipse cx="32" cy="28.4" rx="12.6" ry="14.2" fill="'+A.sk+'"/>';
  if(A.hs==='short')o+='<path d="M19.2 27.6c0-10.4 5.2-16 12.8-16s12.8 5.6 12.8 16c-1.4-5-4.6-7.6-8.6-7.6-2 0-3.2.5-4.2 1.3-1-.8-2.2-1.3-4.2-1.3-4 0-7.2 2.6-8.6 7.6z" fill="'+h+'"/>';
  if(A.hs==='buzz')o+='<path d="M20.4 26.6c1-8.6 5.6-12.6 11.6-12.6s10.6 4 11.6 12.6c-2.6-2.8-6.6-4-11.6-4s-9 1.2-11.6 4z" fill="'+h+'"/>';
  if(A.hs==='curly')o+='<path d="M19.6 26c0-8.6 5.4-13 12.4-13s12.4 4.4 12.4 13z" fill="'+h+'"/><g fill="'+h+'"><circle cx="23.6" cy="19.6" r="5"/><circle cx="32" cy="15.4" r="5.8"/><circle cx="40.4" cy="19.6" r="5"/><circle cx="20.4" cy="26.4" r="3.8"/><circle cx="43.6" cy="26.4" r="3.8"/></g>';
  if(A.hs==='wavy')o+='<path d="M18.8 27.8c-.4-10.4 5-15.8 13.2-15.8s13.6 5.4 13.2 15.8c-2.2-4.6-3.4-6.2-5.2-6.2-1.6 2.6-3.6 3.6-5.6 3.6-1.6-2.2-2.4-2.8-4-2.8s-2.4.6-4 2.8c-2 0-4-1-5.6-3.6-1.8 0-3 1.6-5.2 6.2z" fill="'+h+'"/>';
  if(A.hs==='long')o+='<path d="M19.2 27.6c0-10 5.2-15.6 12.8-15.6s12.8 5.6 12.8 15.6c-1.4-4.8-4.6-7.2-8.6-7.2-2 0-3.2.5-4.2 1.3-1-.8-2.2-1.3-4.2-1.3-4 0-7.2 2.4-8.6 7.2z" fill="'+h+'"/>';
  if(A.hs==='bun')o+='<circle cx="32" cy="9.4" r="4.8" fill="'+h+'"/><path d="M19.6 27.4c0-10.2 5.2-15.8 12.4-15.8s12.4 5.6 12.4 15.8c-1.4-4.8-4.4-7.4-8.4-7.4-2 0-3.2.5-4 1.3-.8-.8-2-1.3-4-1.3-4 0-7 2.6-8.4 7.4z" fill="'+h+'"/>';
  if(A.hs==='bald')o+='<ellipse cx="26.4" cy="20.4" rx="3.6" ry="2.2" fill="#ffffff38" transform="rotate(-22 26.4 20.4)"/>';
  if(hd==='hijab')o+='<path d="M19.2 26.4c1.6-8.6 6.2-12.8 12.8-12.8s11.2 4.2 12.8 12.8c-3.6-3.8-7.6-5.2-12.8-5.2s-9.2 1.4-12.8 5.2z" fill="'+hdc+'"/>';
  if(hd==='cap')o+='<path d="M18.6 24.6c0-8.6 5.6-13 13.4-13s13.4 4.4 13.4 13z" fill="'+hdc+'"/><rect x="14" y="23.6" width="36" height="4" rx="2" fill="'+hdc+'"/><circle cx="32" cy="11.4" r="1.6" fill="'+hdc+'"/>';
  o+='<path d="M23.6 23.6q3-1.7 5.8-.2M34.6 23.4q2.8-1.5 5.8.2" stroke="'+h+'" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
  o+='<ellipse cx="26.8" cy="28.4" rx="2.5" ry="2.7" fill="#fff"/><circle cx="26.9" cy="28.7" r="1.4" fill="#2b2b33"/><circle cx="27.5" cy="28" r=".5" fill="#fff"/>';
  o+='<ellipse cx="37.2" cy="28.4" rx="2.5" ry="2.7" fill="#fff"/><circle cx="37.3" cy="28.7" r="1.4" fill="#2b2b33"/><circle cx="37.9" cy="28" r=".5" fill="#fff"/>';
  o+='<path d="M32 29.8q1.7 3 .3 4.2" stroke="#00000030" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
  o+='<path d="M27.8 37.2q4.2 3.2 8.4 0" stroke="#8d4a45" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
  if(A.bd==='stache')o+='<path d="M27.6 34.6q4.4-1.8 8.8 0-2 2.2-4.4 1.6-2.4.6-4.4-1.6z" fill="'+h+'"/>';
  if(A.bd==='goatee')o+='<path d="M28.8 36.6q3.2 2.8 6.4 0-.8 5.4-3.2 5.4t-3.2-5.4z" fill="'+h+'"/>';
  if(A.bd==='full')o+='<path d="M19.8 28.6c0 12.8 5.8 18.4 12.2 18.4s12.2-5.6 12.2-18.4c-1.4 7.6-3.4 11.2-6.2 12.6-1.4.7-2.6-.8-6-.8s-4.6 1.5-6 .8c-2.8-1.4-4.8-5-6.2-12.6z" fill="'+h+'"/>';
  if(A.gl==='round')o+='<g fill="#ffffff1f" stroke="#2a2f38" stroke-width="1.5"><circle cx="26.8" cy="28.4" r="4.4"/><circle cx="37.2" cy="28.4" r="4.4"/></g><path d="M31.2 28.2h1.6M22.4 28h-2.8M41.6 28h2.8" stroke="#2a2f38" stroke-width="1.5" fill="none"/>';
  if(A.gl==='square')o+='<g fill="#ffffff1f" stroke="#2a2f38" stroke-width="1.5"><rect x="22.2" y="24.4" width="9.2" height="8" rx="2.2"/><rect x="32.6" y="24.4" width="9.2" height="8" rx="2.2"/></g><path d="M31.4 28.2h1.2M22.2 27.4h-2.6M41.8 27.4h2.6" stroke="#2a2f38" stroke-width="1.5" fill="none"/>';
  return o+'</g></svg>';
}
function avPick(q){const a=(q&&q.a)|0;return (a>=1&&a<=AVN)?a:(q&&q.g==='f'?5:(q&&q.g==='m'?1:7))}
function avatarHTML(q,size){if(!q)return '';return '<span class="avw">'+avSVG(avPick(q),size||18)+'</span>'}
function botSet(n,avoid){const out=[],used={};if(avoid)used[avoid]=1;
  for(let i=0;i<n;i++){let k=BOTAV[0];
    for(let j=0;j<BOTAV.length;j++){const c2=BOTAV[(i+j)%BOTAV.length];if(!used[c2]){k=c2;break}}
    used[k]=1;out.push(k)}
  return out;
}

// --- profile: name, gender, country ---
const PK='mw_prof';
function prof(){
  try{const p=JSON.parse(localStorage.getItem(PK)||'{}')||{},av=p.a|0;
    return {g:(p.g==='m'||p.g==='f')?p.g:'',c:(typeof p.c==='string'?p.c:''),a:(av>=1&&av<=AVN)?av:0};
  }catch(e){return {g:'',c:'',a:0}}
}
function setProf(p){try{localStorage.setItem(PK,JSON.stringify({g:p.g||'',c:p.c||'',a:p.a|0}))}catch(e){}}
function allFlags(){return (window.FLAGS||[]).concat(window.FLAGS2||[])}
function flagUrl(c){if(!c)return'';const F=allFlags();for(let i=0;i<F.length;i++)if(F[i].c===c)return F[i].img||'';return''}
function countries(){
  const F=allFlags(),seen={},out=[];
  const ar=(document.documentElement.lang||'ar')!=='en';
  for(const f of F){if(!f||!f.c||seen[f.c])continue;seen[f.c]=1;out.push({c:f.c,n:ar?(f.ar||f.en||f.c):(f.en||f.ar||f.c)})}
  return out.sort((a,b)=>a.n.localeCompare(b.n,ar?'ar':'en'));
}
function profileScreen(msg){
  style();
  const p=prof();
  const render=()=>{
    const a=acct(),list=countries(),fu=flagUrl(p.c);
    app().innerHTML=`<h1>${t('au_profile')}</h1><div class="card au">
    <div>${t('au_name')}</div><input id="pfN" maxlength="20" autocomplete="nickname" value="${esc(nm())}">
    <div>${t('au_gender')}</div><div class="row"><button id="pgM" class="${p.g==='m'?'on':'sec'}">♂ ${t('au_male')}</button><button id="pgF" class="${p.g==='f'?'on':'sec'}">♀ ${t('au_female')}</button></div>
    <div style="margin-top:10px">${t('au_country')}</div>
    <select id="pfC" class="pf-sel"><option value="">${t('au_noCountry')}</option>${list.map(x=>`<option value="${x.c}"${x.c===p.c?' selected':''}>${esc(x.n)}</option>`).join('')}</select>
    <div id="pfF" style="margin:-4px 0 8px;font-size:13px;min-height:16px">${fu?`<img class="flg" src="${fu}" alt="">`:''}</div>
    <div>${t('au_avatar')}</div>
    <div class="avgrid" id="pfA">${Array.from({length:AVN},(_,i)=>`<button data-a="${i+1}" class="${(p.a|0)===i+1?'on':''}">${avSVG(i+1,40)}</button>`).join('')}</div>
    <div class="au-msg" id="pfM">${esc(msg||'')}</div>
    <button id="pfS">${t('au_save')}</button></div>
    <div class="au-note">${a?t('au_showNote'):t('au_guestProfNote')}</div>
    <h2 style="text-align:center;margin:18px 0 4px">${t('m8_stats')}</h2>
    ${a?`<div class="cat" style="text-align:center;margin:0 0 8px">👤 ${t('au_statsAcc')}</div>`:''}
    <div id="pfStats">${(window.MW&&MW.statsHTML)?MW.statsHTML():''}</div>
    <button class="sec" id="pfR">${t('m8_reset')}</button>
    ${a?`<div class="card au"><button class="sec" id="pfP">${t('au_changePass')}</button><button class="sec" id="pfO">${t('au_signout')}</button></div>`:''}
    <button class="sec" id="pfB">${t('au_back')}</button>`;
    const pm=m=>{const el=document.getElementById('pfM');if(el)el.textContent=m};
    document.getElementById('pgM').onclick=()=>{p.g='m';document.getElementById('pgM').className='on';document.getElementById('pgF').className='sec'};
    document.getElementById('pgF').onclick=()=>{p.g='f';document.getElementById('pgF').className='on';document.getElementById('pgM').className='sec'};
    document.getElementById('pfC').onchange=e=>{p.c=e.target.value||'';const el=document.getElementById('pfF');const u=flagUrl(p.c);if(el)el.innerHTML=u?`<img class="flg" src="${u}" alt="">`:''};
    document.getElementById('pfA').onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;p.a=+b.dataset.a;document.querySelectorAll('#pfA button').forEach(x=>x.className=(x===b?'on':''))};
    document.getElementById('pfB').onclick=()=>MW.menu();
    document.getElementById('pfR').onclick=()=>{if(confirm(t('m8_sure'))){try{localStorage.removeItem('mw_stats')}catch(e){}profileScreen(t('au_saved'))}};
    const o=document.getElementById('pfO');
    if(o)o.onclick=()=>{if(confirm(t('au_logoutSure')))out()};
    const cp=document.getElementById('pfP');
    if(cp)cp.onclick=async()=>{
      const a2=acct();if(!a2)return;pm(t('au_busy'));
      try{const {U,auth}=await sdk();await U.sendPasswordResetEmail(auth,a2.email);pm(t('au_mailSent'))}
      catch(e){pm(errMsg(e))}
    };
    document.getElementById('pfS').onclick=async()=>{
      const n=(document.getElementById('pfN').value||'').trim().slice(0,20);
      if(n.length<2)return pm(t('au_shortName'));
      if(!p.g)return pm(t('au_pickGender'));
      const c=(document.getElementById('pfC').value||'');
      setNm(n);setProf({g:p.g,c:c,a:p.a|0});
      const a2=acct();
      if(!a2){pm(t('au_saved')+' · '+t('au_guestProfNote'));setTimeout(()=>MW.menu(),900);return}
      pm(t('au_busy'));
      let okP=true;
      try{
        const api=await fbApi();
        if(api.uid){
          await api.set('users/'+api.uid+'/name',n);
          try{await api.set('users/'+api.uid+'/profile',{g:p.g,c:c||null})}catch(e2){okP=false}
          try{await api.set('users/'+api.uid+'/avatar',p.a||null)}catch(e3){}
        }
        pm(okP?t('au_saved'):t('au_saved')+' · '+t('au_err'));setTimeout(()=>MW.menu(),900);
      }catch(e){pm(t('au_saved')+' · '+t('au_err'));setTimeout(()=>MW.menu(),1200)}
    };
  };
  if(allFlags().length)return render();
  let n=0;const iv=setInterval(()=>{n++;if(allFlags().length||n>25){clearInterval(iv);render()}},120);
}
// --- menu row ---
function badgeHTML(q){
  if(!q)return '';
  const c=flagUrl(q.c);
  return avatarHTML(q)+(c?`<img class="flg" src="${c}" alt="">`:'');
}
function menuHTML(){
  const a=acct(),p=prof();
  if(a)return `<div class="card au-row"><button class="au-who-btn" id="auPr"><div class="au-who">👤 ${badgeHTML(p)}${esc(a.name||a.email)}</div><div class="au-em">${esc(a.email)}</div></button><button class="sec au-mini" id="auOut">${t('au_signout')}</button></div>`;
  return `<div class="row"><button class="sec" id="auPr">👤 ${t('au_profile')}</button><button class="sec" id="auIn">${t('au_signin')}</button></div>`;
}
function wireMenu(){
  const o=document.getElementById('auOut');
  if(o)o.onclick=()=>{if(confirm(t('au_logoutSure')))out()};
  const i=document.getElementById('auIn');
  if(i)i.onclick=()=>form('in');
  const pr=document.getElementById('auPr');
  if(pr)pr.onclick=()=>profileScreen();
}
function boot(){
  style();
  let went=false;
  try{if(entered()&&window.MW&&MW.menu){MW.menu();went=true}}catch(e){}
  if(!went)entry();
  if(acct())setTimeout(()=>{verify()},500);
}
window.MWAuth={boot,entry,form,menuHTML,wireMenu,signOut:out,acct,sdk,fbApi,errMsg,verify,pull,save,mergeStats,stats:readStats,sync:()=>SYNC,prof,setProf,profile:profileScreen,badge:badgeHTML,flagUrl,name:nm,avatar:avatarHTML,avSVG,avN:AVN,bots:botSet};
})();
