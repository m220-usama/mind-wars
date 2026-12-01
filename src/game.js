// Mind Wars: territory quiz vs bots. 4x4 map, grid adjacency.
const N=4,TOTAL=N*N,WAR_ROUNDS=8,BOT_ACC=[0.6,0.5];
let lang=localStorage.getItem('mw_lang')||'ar',S=null;
const $=document.getElementById('app'),t=k=>I18N[lang][k];
const adj=i=>{const r=Math.floor(i/N),c=i%N,a=[];if(r>0)a.push(i-N);if(r<N-1)a.push(i+N);if(c>0)a.push(i-1);if(c<N-1)a.push(i+1);return a};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function setLang(l){lang=l;localStorage.setItem('mw_lang',l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}
function name(p){return p===0?t('you'):t('bot')+' '+p}
function pickQ(){
  const pool=QUESTIONS[lang];
  if(!S.deck||!S.deck.length)S.deck=pool.map((_,i)=>i).sort(()=>Math.random()-.5);
  return pool[S.deck.pop()];
}
function menu(){
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $.innerHTML=`<h1>⚔️ ${t('title')}</h1><div class="card"><div>${t('bots')}</div><div class="row"><button class="sec" id="b1">1</button><button class="sec" id="b2">2</button></div></div>
  <button disabled>${t('online')}</button><button class="sec" id="lg">${t('lang')}</button>`;
  document.getElementById('b1').onclick=()=>start(1);document.getElementById('b2').onclick=()=>start(2);
  document.getElementById('lg').onclick=()=>{setLang(lang==='ar'?'en':'ar');menu()};
}
function start(nb){
  const np=nb+1;S={np,owner:Array(TOTAL).fill(-1),hp:Array(TOTAL).fill(1),cap:Array(TOTAL).fill(false),msg:'',round:0,phase:1,deck:null};
  // human + bots start with a capital (2 hp) in corners/edges
  const starts=[12,3,0,15].slice(0,np);starts.forEach((s,p)=>{S.owner[s]=p;S.hp[s]=2;S.cap[s]=true});
  loop();
}
function count(p){return S.owner.filter(o=>o===p).length}
function draw(extra=''){
  const cells=S.owner.map((o,i)=>`<button class="reg ${o>=0?'p'+o:''} ${S.ok&&S.ok.includes(i)?'ok':''}" data-i="${i}">${S.cap[i]?'🏰':''}<b>${S.hp[i]>1?'❤️❤️':''}</b></button>`).join('');
  const sc=[...Array(S.np).keys()].map(p=>`<span>${name(p)}: ${count(p)}</span>`).join('');
  $.innerHTML=`<div class="bar"><span>${S.phase===1?t('phase1'):t('phase2')+' · '+t('round')+' '+S.round+'/'+WAR_ROUNDS}</span></div><div class="bar">${sc}</div><div class="map">${cells}</div><div class="msg">${S.msg}</div>${extra}`;
}
function ask(q,who){
  return new Promise(res=>{
    const html=`<div class="card"><div class="cat">${t('cats')[q.category]}</div><p>${q.q}</p>${q.options.map((o,i)=>`<button class="opt" data-o="${i}">${o}</button>`).join('')}</div>`;
    const m=document.createElement('div');m.innerHTML=html;$.appendChild(m);
    m.querySelectorAll('.opt').forEach(b=>b.onclick=async()=>{
      const i=+b.dataset.o;m.querySelectorAll('.opt').forEach(x=>x.disabled=true);
      b.classList.add(i===q.answer?'right':'wrong');m.querySelectorAll('.opt')[q.answer].classList.add('right');
      await sleep(900);res(i===q.answer)});
  });
}
const botAnswers=(p)=>Math.random()<BOT_ACC[(p-1)%2];
function pickRegion(ids){return new Promise(res=>{S.ok=ids;draw();document.querySelectorAll('.reg').forEach(b=>{const i=+b.dataset.i;if(ids.includes(i))b.onclick=()=>{S.ok=null;res(i)}})})}
async function humanClaim(){
  S.msg=t('claimTurn');draw();const q=pickQ();const right=await ask(q);
  const free=S.owner.map((o,i)=>o<0?i:-1).filter(i=>i>=0);
  if(!free.length)return;
  if(right){S.msg=t('right')+' '+t('claim');const i=await pickRegion(free);S.owner[i]=0;S.hp[i]=1;S.cap[i]=false}
  else S.msg=t('wrongA');
}
function botClaim(p){
  const free=S.owner.map((o,i)=>o<0?i:-1).filter(i=>i>=0);if(!free.length)return;
  if(botAnswers(p)){const mine=free.filter(i=>adj(i).some(a=>S.owner[a]===p));const pool=mine.length?mine:free;
    const i=pool[Math.floor(Math.random()*pool.length)];S.owner[i]=p;S.hp[i]=1;S.cap[i]=false;S.msg=`${name(p)} ${t('botClaim')}`}
  else S.msg=`${name(p)}: ${t('wrongA')}`;
}
function targets(p){const s=new Set();S.owner.forEach((o,i)=>{if(o===p)adj(i).forEach(a=>{if(S.owner[a]>=0&&S.owner[a]!==p)s.add(a)})});return [...s]}
function resolve(att,i,aRight,dRight){
  if(aRight&&!dRight){S.hp[i]--;if(S.hp[i]<=0){S.owner[i]=att;S.hp[i]=1;S.cap[i]=false;return 'cap'}return 'hit'}
  return 'held';
}
async function humanAttack(){
  const tg=targets(0);if(!tg.length)return;
  S.msg=t('attack');S.ok=tg;draw(`<button class="sec" id="sk">${t('skip')}</button>`);
  const i=await new Promise(r=>{
    document.getElementById('sk').onclick=()=>r(-1);
    document.querySelectorAll('.reg').forEach(b=>{const k=+b.dataset.i;if(tg.includes(k))b.onclick=()=>r(k)});
  });
  S.ok=null;if(i<0)return;
  const def=S.owner[i],q=pickQ();draw();const a=await ask(q);const d=botAnswers(def);
  const r=resolve(0,i,a,d);S.msg=r==='cap'?t('captured'):r==='hit'?t('hit'):t('held');
}
async function botAttack(p){
  const tg=targets(p);if(!tg.length)return;const i=tg[Math.floor(Math.random()*tg.length)];
  const def=S.owner[i],a=botAnswers(p);let d;
  if(def===0){draw();const q=pickQ();d=await ask(q)}else d=botAnswers(def);
  const r=resolve(p,i,a,d);S.msg=`${name(p)} ${t('botAtk')} ${name(def)} ${r==='cap'?t('botWon'):r==='hit'?t('hit'):t('botLost')}`;
}
async function loop(){
  while(S.owner.includes(-1)){ // claim phase
    S.phase=1;await humanClaim();draw();await sleep(500);
    for(let p=1;p<S.np&&S.owner.includes(-1);p++){botClaim(p);draw();await sleep(700)}
  }
  S.phase=2;
  for(S.round=1;S.round<=WAR_ROUNDS;S.round++){
    S.msg='';draw();
    if(count(0)>0)await humanAttack();draw();await sleep(600);
    for(let p=1;p<S.np;p++){if(count(p)>0){await botAttack(p);draw();await sleep(900)}}
    if([...Array(S.np).keys()].filter(p=>count(p)>0).length<=1)break;
  }
  const sc=[...Array(S.np).keys()].map(p=>[p,count(p)]).sort((a,b)=>b[1]-a[1]);
  S.msg='';draw(`<div class="card"><h2>🏆 ${t('win')}: ${name(sc[0][0])} (${sc[0][1]} ${t('regions')})</h2></div><button id="ag">${t('again')}</button>`);
  document.getElementById('ag').onclick=menu;
}
setLang(lang);menu();
