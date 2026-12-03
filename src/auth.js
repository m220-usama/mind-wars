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
au_statsGuest:"تقدمك محفوظ على الجهاز ده بس. سجل دخول عشان يفضل معاك على أي موبايل"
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
au_statsGuest:"Your progress is saved on this device only. Sign in to keep it on any phone"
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
// --- menu row ---
function menuHTML(){
  const a=acct();
  if(a)return `<div class="card au-row"><div><div class="au-who">👤 ${esc(a.name||a.email)}</div><div class="au-em">${esc(a.email)}</div></div><button class="sec au-mini" id="auOut">${t('au_signout')}</button></div>`;
  return `<button class="sec" id="auIn">${t('au_signin')}</button>`;
}
function wireMenu(){
  const o=document.getElementById('auOut');
  if(o)o.onclick=()=>{if(confirm(t('au_logoutSure')))out()};
  const i=document.getElementById('auIn');
  if(i)i.onclick=()=>form('in');
}
function boot(){
  style();
  let went=false;
  try{if(entered()&&window.MW&&MW.menu){MW.menu();went=true}}catch(e){}
  if(!went)entry();
  if(acct())setTimeout(()=>{verify()},500);
}
window.MWAuth={boot,entry,form,menuHTML,wireMenu,signOut:out,acct,sdk,fbApi,errMsg,verify,pull,save,mergeStats,stats:readStats,sync:()=>SYNC};
})();
