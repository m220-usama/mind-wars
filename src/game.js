// Mind Wars v0.2: territory quiz on a world map (24 regions) vs 1-3 bots.
const WAR_ROUNDS=12,BONUS=2,LEVELS={easy:.4,medium:.6,hard:.8};
const COLORS=['#2e8b57','#c0392b','#2980b9','#d68910'];
const CONT_BASE={as:['#b5694a','#a05a3e'],af:['#c9a227','#b38f1f'],na:['#4a8fb3','#3d7a9a'],sa:['#6a994e','#5a8541'],eu:['#8e6bbf','#7a59a8'],oc:['#2a9d8f','#228b7e'],an:['#9fb4c7','#8aa0b5']};
const REG=WORLD.regions,N=REG.length,IDX={};REG.forEach((r,i)=>IDX[r.id]=i);
const ADJ=REG.map(r=>r.adj.map(a=>IDX[a]));
const contShade={};REG.forEach((r,i)=>{contShade[r.cont]=(contShade[r.cont]||0);r.shade=contShade[r.cont]++%2});
const CONT_IDS={};REG.forEach((r,i)=>(CONT_IDS[r.cont]=CONT_IDS[r.cont]||[]).push(i));
let lang=localStorage.getItem('mw_lang')||'ar',S=null,cfg={bots:2,level:'medium'},zoomPct=220;
const $=document.getElementById('app'),t=k=>I18N[lang][k];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rn=i=>lang==='ar'?REG[i].ar:REG[i].en, rs=i=>lang==='ar'?REG[i].sar:REG[i].sen;
function setLang(l){lang=l;localStorage.setItem('mw_lang',l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}
const name=p=>p===0?t('you'):t('bot')+' '+p;
const count=p=>S.owner.filter(o=>o===p).length;
function score(p){let s=count(p);for(const c in CONT_IDS){const ids=CONT_IDS[c];if(ids.length>1&&ids.every(i=>S.owner[i]===p))s+=BONUS}return s}
function bonusOf(p){let b=0;for(const c in CONT_IDS){const ids=CONT_IDS[c];if(ids.length>1&&ids.every(i=>S.owner[i]===p))b++}return b}
function pickQ(){const pool=QUESTIONS[lang];if(!S.deck||!S.deck.length)S.deck=pool.map((_,i)=>i).sort(()=>Math.random()-.5);return pool[S.deck.pop()]}
function menu(){
  setLang(lang);
  const b=n=>`<button class="${cfg.bots===n?'on':'sec'}" data-b="${n}">${n}</button>`;
  const l=k=>`<button class="${cfg.level===k?'on':'sec'}" data-l="${k}">${t(k)}</button>`;
  $.innerHTML=`<h1>⚔️ ${t('title')}</h1><div class="card"><div>${t('bots')}</div><div class="row">${b(1)}${b(2)}${b(3)}</div>
  <div style="margin-top:10px">${t('level')}</div><div class="row">${l('easy')}${l('medium')}${l('hard')}</div></div>
  <button id="go">${t('start')}</button><button disabled>${t('online')}</button><button class="sec" id="lg">${t('lang')}</button>`;
  $.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{cfg.bots=+x.dataset.b;menu()});
  $.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{cfg.level=x.dataset.l;menu()});
  document.getElementById('go').onclick=()=>start();
  document.getElementById('lg').onclick=()=>{setLang(lang==='ar'?'en':'ar');menu()};
}
function start(){
  const np=cfg.bots+1;
  S={np,acc:LEVELS[cfg.level],owner:Array(N).fill(-1),hp:Array(N).fill(1),cap:Array(N).fill(false),msg:'',round:0,phase:1,deck:null,ok:null};
  loop();
}
// ---- drawing ----
function fillOf(i){const o=S.owner[i];return o>=0?COLORS[o]:CONT_BASE[REG[i].cont][REG[i].shade]}
function draw(extra='',onPick=null){
  const old=document.querySelector('.mapwrap'),sl=old?old.scrollLeft:null;
  const sel=S.ok||[];
  const base=REG.map((r,i)=>sel.includes(i)?'':`<path d="${r.path}" fill="${fillOf(i)}" stroke="${fillOf(i)}"/>`).join('');
  const top=sel.map(i=>`<path class="sel" data-i="${i}" d="${REG[i].path}" fill="${fillOf(i)}"/><circle class="hit" data-i="${i}" cx="${REG[i].cx}" cy="${REG[i].cy}" r="5"/>`).join('');
  const labels=REG.map((r,i)=>`<text class="lbl" x="${r.cx}" y="${r.cy}">${S.cap[i]?'★ ':''}${rs(i)}${S.hp[i]>1?' ♥♥':''}</text>`).join('');
  const sc=[...Array(S.np).keys()].map(p=>`<span class="pill" style="background:${COLORS[p]}">${name(p)}: ${score(p)}</span>`).join('');
  const ph=S.phase===1?t('phase1'):S.phase===2?t('phase2'):t('phase3')+' · '+t('round')+' '+S.round+'/'+WAR_ROUNDS;
  const chips=sel.length?`<div class="chips">${sel.map(i=>`<button class="sec" data-i="${i}">${rn(i)}</button>`).join('')}</div>`:'';
  $.innerHTML=`<div class="bar"><b>${ph}</b><span class="zoom">${t('zoom')}<button class="sec" data-z="-1">−</button><button class="sec" data-z="1">+</button></span></div><div class="bar">${sc}</div>
  <div class="mapwrap" dir="ltr"><svg viewBox="0 0 ${WORLD.w} ${WORLD.h}" style="width:${zoomPct}%">${base}${top}${labels}</svg></div>${chips}<div class="msg">${S.msg}</div><div id="ex">${extra}</div>`;
  const w=document.querySelector('.mapwrap');
  w.scrollLeft=sl!==null?sl:Math.max(0,w.scrollWidth*.56-w.clientWidth/2);
  $.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{zoomPct=Math.max(100,Math.min(500,zoomPct+(+b.dataset.z)*80));draw(extra,onPick)});
  if(onPick)$.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>onPick(+e.dataset.i));
}
const pickRegion=ids=>new Promise(res=>{S.ok=ids;draw('',i=>{S.ok=null;res(i)})});
function ask(q){
  return new Promise(res=>{
    const m=document.createElement('div');m.className='card';
    m.innerHTML=`<div class="cat">${t('cats')[q.category]}</div><p>${q.q}</p>${q.options.map((o,i)=>`<button class="opt" data-o="${i}">${o}</button>`).join('')}`;
    document.getElementById('ex').appendChild(m);
    m.querySelectorAll('.opt').forEach(b=>b.onclick=async()=>{
      const i=+b.dataset.o,all=m.querySelectorAll('.opt');all.forEach(x=>x.disabled=true);
      b.classList.add(i===q.answer?'right':'wrong');all[q.answer].classList.add('right');
      await sleep(900);res(i===q.answer)});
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
async function humanClaim(){
  S.msg=t('claimTurn');draw();const right=await ask(pickQ());
  if(!freeRegions().length)return;
  if(right){S.msg=t('right')+' '+t('claim');const i=await pickRegion(claimable(0));S.owner[i]=0;S.hp[i]=1;S.cap[i]=false;S.msg=''}
  else S.msg=t('wrongA');
}
function botClaim(p){
  if(!freeRegions().length)return;
  if(botAnswers()){const pool=claimable(p),i=pool[Math.floor(Math.random()*pool.length)];S.owner[i]=p;S.hp[i]=1;S.cap[i]=false;S.msg=`${name(p)} ${t('botClaim')} ${rn(i)}`}
  else S.msg=`${name(p)}: ${t('wrongA')}`;
}
async function humanAttack(){
  const tg=targets(0);if(!tg.length)return;
  S.msg=t('attack');S.ok=tg;
  const i=await new Promise(r=>{draw(`<button class="sec" id="sk">${t('skip')}</button>`,r);document.getElementById('sk').onclick=()=>r(-1)});
  S.ok=null;if(i<0){S.msg='';return}
  const def=S.owner[i];draw();const a=await ask(pickQ());const d=botAnswers();
  const r=resolve(0,i,a,d);S.msg=`${rn(i)}: `+(r==='cap'?t('captured'):r==='hit'?t('hit'):t('held'));
}
async function botAttack(p){
  const tg=targets(p);if(!tg.length)return;
  const weak=tg.filter(i=>S.hp[i]===1),pool=weak.length?weak:tg,i=pool[Math.floor(Math.random()*pool.length)];
  const def=S.owner[i],a=botAnswers();let d;
  if(def===0){S.msg=`${name(p)} ${t('botAtk')} ${rn(i)}`;draw();d=await ask(pickQ())}else d=botAnswers();
  const r=resolve(p,i,a,d);S.msg=`${name(p)} ${t('botAtk')} ${rn(i)} (${name(def)}) ${r==='cap'?t('botWon'):r==='hit'?t('hit'):t('botLost')}`;
}
async function loop(){
  S.phase=1;S.msg=t('placeCap');
  const c=await pickRegion([...Array(N).keys()]);S.owner[c]=0;S.hp[c]=2;S.cap[c]=true;
  for(let p=1;p<S.np;p++)botCapital(p);
  S.phase=2;S.msg='';draw();await sleep(500);
  while(freeRegions().length){
    await humanClaim();draw();await sleep(500);
    for(let p=1;p<S.np&&freeRegions().length;p++){botClaim(p);draw();await sleep(700)}
  }
  S.phase=3;
  for(S.round=1;S.round<=WAR_ROUNDS;S.round++){
    S.msg='';draw();
    await humanAttack();draw();await sleep(600);
    for(let p=1;p<S.np;p++){if(count(p)>0&&count(0)>0){await botAttack(p);draw();await sleep(900)}}
    if(count(0)===0||[...Array(S.np).keys()].filter(p=>count(p)>0).length<=1)break;
  }
  const sc=[...Array(S.np).keys()].map(p=>[p,score(p),count(p),bonusOf(p)]).sort((a,b)=>b[1]-a[1]);
  S.msg='';
  const rows=sc.map(([p,s,c,b])=>`<div class="bar"><span class="pill" style="background:${COLORS[p]}">${name(p)}</span><span>${c} ${t('regions')}${b?` + ${b}× ${t('bonus')} (+${b*BONUS})`:''} = <b>${s}</b> ${t('pts')}</span></div>`).join('');
  draw(`<div class="card"><h2>🏆 ${t('win')}: ${name(sc[0][0])}</h2>${rows}</div><button id="ag">${t('again')}</button>`);
  document.getElementById('ag').onclick=menu;
}
menu();
