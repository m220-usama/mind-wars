// وعي v0.5 sound: everything is synthesized live with the Web Audio API. No audio files, no licences.
(function(){
'use strict';
const KEY='wy_snd';
const st={on:true,mv:.5,sv:.8,fx:1};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const lg=()=>document.documentElement.lang==='en'?'en':'ar';
const TX={
 ar:{title:'الإعدادات',music:'الموسيقى',sfx:'المؤثرات',fx:'تقليل الحركات',on:'الصوت شغال'},
 en:{title:'Settings',music:'Music',sfx:'Effects',fx:'Reduce effects',on:'Sound on'}};
const tx=k=>TX[lg()][k];
let ctx=null,out,mg,sg,an,noiseBuf,mood='calm',playing=false,timer=null,nextT=0,step=0;
const hz=m=>440*Math.pow(2,(m-69)/12);
function gains(){if(!ctx)return;mg.gain.value=st.on?st.mv*.4:0;sg.gain.value=st.on?st.sv*.7:0}
function ensure(){
  if(ctx)return ctx;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  ctx=new AC();
  const comp=ctx.createDynamicsCompressor();an=ctx.createAnalyser();an.fftSize=1024;
  mg=ctx.createGain();sg=ctx.createGain();
  mg.connect(comp);sg.connect(comp);comp.connect(an);an.connect(ctx.destination);
  const n=ctx.sampleRate*1,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;noiseBuf=b;
  gains();return ctx;
}
function tone(f,dur,o){
  o=o||{};const t=o.t||ctx.currentTime,osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type=o.type||'sine';osc.frequency.setValueAtTime(f,t);
  if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  if(o.det)osc.detune.value=o.det;
  const v=o.v||.3,a=o.a||.005;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  if(o.lp){const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;osc.connect(fl);fl.connect(g)}else osc.connect(g);
  g.connect(o.d||sg);osc.start(t);osc.stop(t+dur+.05);
}
function noise(dur,o){
  o=o||{};const t=o.t||ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=noiseBuf;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f1||800,t);
  if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.3,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(o.d||sg);s.start(t);s.stop(t+dur+.05);
}
const FX={
 click(){tone(520,.07,{type:'triangle',v:.22,to:360})},
 sel(){tone(660,.09,{type:'sine',v:.28});tone(990,.12,{type:'sine',v:.18,t:ctx.currentTime+.05})},
 place(){tone(110,.35,{type:'sine',v:.5,to:55});noise(.2,{type:'lowpass',f1:600,f2:100,v:.3});[0,.12].forEach((d,i)=>tone(hz(60+i*7),.3,{type:'triangle',v:.2,t:ctx.currentTime+.1+d}))},
 claim(){[72,76,79].forEach((m,i)=>tone(hz(m),.25,{type:'triangle',v:.24,t:ctx.currentTime+i*.07}))},
 atk(){noise(.4,{type:'bandpass',f1:300,f2:3000,v:.3,a:.2});tone(180,.4,{type:'sawtooth',v:.1,to:420,lp:900})},
 hit(){noise(.25,{type:'lowpass',f1:1500,f2:150,v:.5});tone(90,.25,{type:'sine',v:.5,to:45})},
 cap(){noise(.3,{type:'lowpass',f1:1500,f2:150,v:.45});tone(90,.3,{type:'sine',v:.5,to:45});[67,71,74,79].forEach((m,i)=>tone(hz(m),.3,{type:'triangle',v:.22,t:ctx.currentTime+.18+i*.08}))},
 right(){tone(hz(76),.15,{type:'triangle',v:.3});tone(hz(83),.3,{type:'triangle',v:.3,t:ctx.currentTime+.12})},
 wrong(){tone(220,.35,{type:'sawtooth',v:.2,to:110,lp:700})},
 tick(){tone(1300,.04,{type:'square',v:.1,lp:3000})},
 ping(){tone(hz(84),.2,{type:'sine',v:.3});tone(hz(88),.3,{type:'sine',v:.25,t:ctx.currentTime+.12})},
 win(){[60,64,67,72,67,72,76,79].forEach((m,i)=>{tone(hz(m),.35,{type:'triangle',v:.28,t:ctx.currentTime+i*.13});tone(hz(m-12),.35,{type:'sine',v:.2,t:ctx.currentTime+i*.13})})},
 lose(){[67,64,60,55].forEach((m,i)=>tone(hz(m),.5,{type:'triangle',v:.25,t:ctx.currentTime+i*.22,lp:1200}))},
 horn(){[45,45,52].forEach((m,i)=>tone(hz(m),1.1,{type:'sawtooth',v:.16,a:.12,lp:1200,t:ctx.currentTime+i*.02}));tone(hz(33),1.2,{type:'sine',v:.3,a:.1,to:30});noise(.5,{type:'lowpass',f1:900,f2:200,v:.12,a:.15})}
};
function sfx(n){
  try{
    if(st.on&&navigator.vibrate&&st.fx&&(n==='click'||n==='cap'||n==='hit'))navigator.vibrate(n==='click'?8:30);
    if(!st.on||!ctx||ctx.state!=='running')return;
    const f=FX[n];if(f)f();
  }catch(e){}
}
// ---- generative music ----
const CH={calm:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],war:[[50,53,57],[46,50,53],[43,46,50],[45,49,52]],final:[[45,48,52],[43,46,50],[41,44,48],[40,43,47]]};
const SC={calm:[57,60,62,64,67,69,72,74],war:[50,53,55,57,58,61,62,65],final:[52,55,57,59,60,63,64,67]};
function doStep(t,s){
  const sb=s%16,bi=Math.floor(s/16)%4,ch=CH[mood][bi],bpm=mood==='final'?132:mood==='war'?104:76,spb=60/bpm,s16=spb/4;
  if(sb===0){
    ch.forEach(m=>{tone(hz(m),s16*16,{type:'triangle',v:.07,a:.9,lp:900,d:mg,t,det:-6});tone(hz(m),s16*16,{type:'triangle',v:.07,a:.9,lp:900,d:mg,t,det:6})});
    tone(hz(ch[0]-12),s16*8,{type:'sine',v:.22,a:.05,d:mg,t});
  }
  if(mood==='calm'){
    if(sb%2===0&&Math.random()<.55){const n=SC.calm[Math.floor(Math.random()*SC.calm.length)];tone(hz(n),.9,{type:'sine',v:.12,a:.01,d:mg,t});tone(hz(n+12),.5,{type:'triangle',v:.04,d:mg,t})}
  }else{
    if(sb%4===0)tone(70,.25,{type:'sine',v:.35,to:40,d:mg,t});
    if(mood==='final'&&sb%4===2)noise(.08,{type:'highpass',f1:7000,v:.03,d:mg,t});
    if(sb%8===6)noise(.12,{type:'highpass',f1:5000,v:.04,d:mg,t});
    if(sb%2===0&&Math.random()<(mood==='final'?.5:.35)){const n=SC[mood][Math.floor(Math.random()*SC[mood].length)];tone(hz(n),.4,{type:'triangle',v:.1,d:mg,t,lp:1500})}
  }
}
function sched(){
  if(!ctx||!playing||ctx.state!=='running')return;
  const s16=60/(mood==='final'?132:mood==='war'?104:76)/4;
  if(nextT<ctx.currentTime)nextT=ctx.currentTime+.05;
  while(nextT<ctx.currentTime+.6){doStep(nextT,step);nextT+=s16;step++}
}
function startMusic(){if(!ctx||playing)return;playing=true;nextT=ctx.currentTime+.1;timer=setInterval(sched,150)}
function stopMusic(){playing=false;if(timer){clearInterval(timer);timer=null}}
function apply(){
  gains();
  if(st.on){const c=ensure();if(c){if(c.state!=='running')c.resume();startMusic()}}else stopMusic();
  document.body.classList.toggle('nofx',!st.fx);
  const b=document.getElementById('mwsnd');if(b)b.textContent='⚙️';
  const m=document.getElementById('mwmute');if(m)m.textContent=st.on?'🔊':'🔇';
}
// ---- UI ----
const css=`#mwsnd{position:fixed;bottom:8px;inset-inline-end:8px;z-index:60;width:auto;margin:0;padding:8px 12px;border-radius:20px;font-size:16px}
#mwmute{position:fixed;bottom:8px;inset-inline-end:60px;z-index:60;width:auto;margin:0;padding:8px 12px;border-radius:20px;font-size:16px}
#mwsp{position:fixed;bottom:52px;inset-inline-end:8px;z-index:60;width:min(280px,92vw);background:var(--panel,#243759);border:1px solid var(--line,#fff3);border-radius:12px;padding:10px;display:none;font-size:14px;box-shadow:0 8px 24px #0008}
#mwsp.o{display:block}#mwsp label{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0}#mwsp input[type=range]{flex:1;width:auto;margin:0;padding:0}
`;
function build(){
  const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  const m=document.createElement('button');m.id='mwmute';m.className='sec';m.setAttribute('aria-label','mute');document.body.appendChild(m);
  m.onclick=()=>{st.on=!st.on;save();apply();if(st.on)sfx('click')};
  const b=document.createElement('button');b.id='mwsnd';b.className='sec';b.setAttribute('aria-label','settings');document.body.appendChild(b);
  const p=document.createElement('div');p.id='mwsp';document.body.appendChild(p);
  b.onclick=()=>{
    p.classList.toggle('o');
    if(p.classList.contains('o'))panel();
  };
  apply();
}
function panel(){
  const p=document.getElementById('mwsp');
  const T=window.MWTheme||null,u=(T&&T.ui)?T.ui():{},th=(T&&T.get)?T.get():'night';
  const on=k=>th===k?' on':'';
  const M=window.MW,lg=(M&&M.getLang&&(document.getElementById('go')||document.getElementById('aug')))?M.getLang():null;
  const lgRow=lg?`<div class="row" style="margin:6px 0"><button class="${lg==='ar'?'on':'sec'}" data-lg="ar" aria-pressed="${lg==='ar'}">عربي</button><button class="${lg==='en'?'on':'sec'}" data-lg="en" aria-pressed="${lg==='en'}">English</button></div>`:'';
  p.innerHTML=`<b>${tx('title')}</b>${lgRow}<label><span>${tx('on')}</span><input type="checkbox" id="mwon" ${st.on?'checked':''}></label><label><span>${tx('music')}</span><input type="range" id="mwmv" min="0" max="100" value="${Math.round(st.mv*100)}"></label><label><span>${tx('sfx')}</span><input type="range" id="mwsv" min="0" max="100" value="${Math.round(st.sv*100)}"></label><label><span>${tx('fx')}</span><input type="checkbox" id="mwfx" ${st.fx?'':'checked'}></label>
  <div style="border-top:1px solid var(--line,#fff3);margin:8px 0"></div><b>${u.title||'Theme'}</b>
  <div class="row" style="margin:6px 0"><button class="${th==='night'?'on':'sec'}" data-th="night">${u.night||'Night'}</button><button class="${th==='sand'?'on':'sec'}" data-th="sand">${u.sand||'Sand'}</button><button class="${th==='green'?'on':'sec'}" data-th="green">${u.green||'Green'}</button></div>
  <label><span>${u.cb||'Colour-blind map'}</span><input type="checkbox" id="mwcb" ${(T&&T.cb&&T.cb())?'checked':''}></label>`;
  p.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{if(b.dataset.lg===lg)return;M.setLang(b.dataset.lg);if(document.getElementById('go'))M.menu();else if(window.MWAuth&&MWAuth.entry)MWAuth.entry();panel()});
  document.getElementById('mwon').onchange=e=>{st.on=e.target.checked;save();apply();};
  document.getElementById('mwmv').oninput=e=>{st.mv=e.target.value/100;save();gains()};
  document.getElementById('mwsv').oninput=e=>{st.sv=e.target.value/100;save();gains()};
  document.getElementById('mwsv').onchange=()=>sfx('click');
  document.getElementById('mwfx').onchange=e=>{st.fx=e.target.checked?0:1;save();apply()};
  if(T){
    p.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{T.set(b.dataset.th);panel()});
    const cb=document.getElementById('mwcb');if(cb)cb.onchange=e=>T.setCb(e.target.checked);
  }
}
// first tap anywhere unlocks audio for users who already chose sound on
document.addEventListener('pointerdown',e=>{
  if(st.on){const c=ensure();if(c&&c.state!=='running')c.resume();if(c)startMusic()}
  const b=e.target&&e.target.closest&&e.target.closest('button');
  if(b&&b.id!=='mwsnd')sfx('click');
},true);
document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  if(document.hidden)ctx.suspend();else if(st.on)ctx.resume();
});
window.MWSound={sfx,mood:m=>{if(m==='war'||m==='calm'||m==='final')mood=m},isOn:()=>!!st.on,fx:()=>!!st.fx,_an:()=>an,_ctx:()=>ctx,_st:st};
if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
