// Fireworks in particle form: rocket launchers, sky shots, a firecracker string and a name finale.
// GSAP drives the timing and flight; particles react to the pointer. Skipped without GSAP or with reduced motion.
(function(){
if(!window.gsap||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const tools=document.querySelector('[data-tools]');
if(!tools)return;

const small=innerWidth<760;
const MAX=small?1100:2600;          // most sparks alive at once
const NAME='AARYAN';                // finale text
const COLORS=['#e9bc4a','#b89ae8','#f3f1ea','#ff7b52','#f6d98a','#d9c8ff'];
// on the light theme, sparks are painted solid and pale colours are darkened
const DARKER={'#e9bc4a':'#96690c','#e9bc4a':'#96690c','#f6d98a':'#8a6410','#b89ae8':'#5b3a9e','#d9c8ff':'#4a3586','#f3f1ea':'#232038','#fff':'#232038','#ff7b52':'#b9411c'};
const day=()=>document.documentElement.dataset.theme==='day';
const tone=c=>day()?DARKER[c]||c:c;
const rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];

const cv=document.createElement('canvas');cv.id='fireworks';cv.setAttribute('aria-hidden','true');
document.body.appendChild(cv);
const cx=cv.getContext('2d');
let W=0,H=0;
function size(){
  const d=Math.min(devicePixelRatio||1,1.5);
  W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
}
size();addEventListener('resize',size);

const sparks=[];          // free particles
const rockets=new Set();  // shells in flight
const shapes=new Set();   // particle drawings: launchers, crackers, name
const jobs=new Set();     // live GSAP tweens, so Stop can kill them
let running=false,show=false;
const flash={a:0,x:0,y:0,c:'#fff'};
const dim={a:0};            // darkens the page behind the finale so the name reads

const track=(t,then)=>{jobs.add(t);t.eventCallback('onComplete',()=>{jobs.delete(t);then&&then()});return t};
const later=(s,fn)=>track(gsap.delayedCall(s,()=>{}),fn);

// pointer reaction
const ptr={x:-999,y:-999};
const move=e=>{ptr.x=e.clientX;ptr.y=e.clientY};
addEventListener('pointermove',move,{passive:true});
addEventListener('pointerdown',move,{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType==='touch')ptr.x=ptr.y=-999});
function push(x,y,force){
  const dx=x-ptr.x,dy=y-ptr.y,d2=dx*dx+dy*dy,R=110;
  if(d2>R*R||!d2)return null;
  const d=Math.sqrt(d2),f=(1-d/R)*force;
  return[dx/d*f,dy/d*f];
}

// sound, only when the site's sound switch is on
let ac,noise;
function bang(vol,freq,len){
  const s=document.getElementById('soundb');
  if(!s||s.getAttribute('aria-pressed')!=='true')return;
  try{
    ac=ac||new AudioContext();ac.resume();
    if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
    n.buffer=noise;f.type='lowpass';f.frequency.value=freq;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);
    n.connect(f).connect(g).connect(ac.destination);n.start();n.stop(t+len);
  }catch(_){}
}

function spark(x,y,vx,vy,color,o){
  if(sparks.length>=MAX)return;
  sparks.push(Object.assign({x,y,vx,vy,color,life:1,fade:.014,g:.045,drag:.975,w:2,tail:2.5,crackle:false},o));
}

/* ---------- sky shots ---------- */
const TYPES=['peony','ring','willow','crackle','double'];
function burst(x,y,type,color){
  const s=small?.7:1,n=Math.round((type==='willow'?90:130)*s),c2=pick(COLORS);
  if(type==='ring'){
    const tilt=rand(.35,.9),rot=rand(0,3.14);
    for(let i=0;i<n;i++){const a=i/n*6.283,px=Math.cos(a)*7*s,py=Math.sin(a)*7*s*tilt;
      spark(x,y,px*Math.cos(rot)-py*Math.sin(rot),px*Math.sin(rot)+py*Math.cos(rot),color)}
    for(let i=0;i<30;i++){const a=rand(0,6.283),v=rand(.5,2.5);spark(x,y,Math.cos(a)*v,Math.sin(a)*v,c2)}
  }else{
    for(let i=0;i<n;i++){
      const a=rand(0,6.283),v=Math.sqrt(Math.random())*7.5*s;
      const vx=Math.cos(a)*v,vy=Math.sin(a)*v;
      if(type==='willow')spark(x,y,vx*.7,vy*.7,'#e9bc4a',{fade:.007,drag:.965,g:.055,tail:7,w:1.5});
      else if(type==='crackle')spark(x,y,vx,vy,color,{fade:.022,crackle:true});
      else if(type==='double')spark(x,y,i%2?vx:vx*.5,i%2?vy:vy*.5,i%2?color:c2);
      else spark(x,y,vx,vy,color);
    }
  }
  Object.assign(flash,{x,y,c:color});
  track(gsap.fromTo(flash,{a:.55},{a:0,duration:.5,ease:'power2.out',overwrite:true}));
  bang(.22,900,.7);
}
function launch(fromX,fromY,toX,toY,type,color){
  const r={x:fromX,y:fromY,color:color||pick(COLORS)};
  rockets.add(r);wake();
  const dur=gsap.utils.clamp(.55,1.4,Math.abs(fromY-toY)/520);
  track(gsap.to(r,{keyframes:{'50%':{x:(fromX+toX)/2+rand(-24,24)}},y:toY,duration:dur,ease:'power2.out'}),
    ()=>{rockets.delete(r);burst(r.x,r.y,type||pick(TYPES),r.color)});
  track(gsap.to(r,{x:toX,duration:dur*.5,delay:dur*.5,ease:'sine.out'}));
  bang(.05,2400,.25);
}

/* ---------- particle drawings ---------- */
// points are [x,y,color]; they fly in from a scattered state and assemble
function shape(points,o){
  const s=Object.assign({dx:0,dy:0,alpha:1,size:2.4},o);
  s.p=points.map(([x,y,color])=>({x,y,color,ox:0,oy:0,vx:0,vy:0}));
  shapes.add(s);wake();
  const from=s.from||(()=>[rand(0,W),rand(0,H)]);
  s.p.forEach(p=>{const[fx,fy]=from();track(gsap.from(p,{x:fx,y:fy,duration:rand(.6,1.1),ease:'expo.out'}))});
  return s;
}
// turn a drawing back into loose sparks
function shatter(s,power){
  if(!shapes.delete(s))return;
  s.p.forEach(p=>spark(p.x+p.ox+s.dx,p.y+p.oy+s.dy,rand(-power,power),rand(-power,power*.4),p.color,{fade:rand(.012,.024),g:.09}));
}

function makeLauncher(x,lean){
  const pts=[],base=H-14,tube=small?48:70;
  for(let t=-1;t<=1;t++)for(let i=0;i<=tube;i+=5)for(let e=-5;e<=5;e+=5)
    pts.push([x+t*19+lean*i*.35+e,base-14-i,i>tube-8?'#e9bc4a':t?'#f3f1ea':'#ff7b52']);
  for(let i=-38;i<=38;i+=5)for(let j=0;j<=10;j+=5)pts.push([x+i,base-j,'#e9bc4a']);
  const s=shape(pts,{});
  s.mouth=t=>[x+t*19+lean*tube*.35,base-14-tube];
  return s;
}
function fire(l,type){
  if(!shapes.has(l))return;
  const[mx,my]=l.mouth((Math.random()*3|0)-1);
  track(gsap.fromTo(l,{dy:9},{dy:0,duration:.4,ease:'elastic.out(1,.35)'}));
  for(let i=0;i<14;i++)spark(mx,my,rand(-2,2),rand(-5,-1),'#e9bc4a',{fade:.04});
  launch(mx,my,gsap.utils.clamp(30,W-30,mx+rand(-.05,.45)*W*(mx<W/2?1:-1)),rand(H*.12,H*.45),type);
}

// a string of firecrackers hanging below the header, burning from the bottom up
function crackerString(x){
  const top=Math.min(100,H*.14),count=small?9:13,gap=Math.min(30,(H*.6)/count);
  const cord=shape(Array.from({length:Math.ceil(count*gap/6)},(_,i)=>[x,top+i*6,'#f3f1ea']),{size:1.6,from:()=>[x,-20]});
  const list=[];
  for(let i=0;i<count;i++){
    const side=i%2?1:-1,y=top+i*gap+10,pts=[];
    for(let l=4;l<=26;l+=3.5)for(let w=-3;w<=3;w+=3)
      pts.push([x+side*(l*.9)+side*w*.3,y+l*.45-w,l>23?'#e9bc4a':'#ff7b52']);
    list.push(shape(pts,{from:()=>[x,-20]}));
  }
  list.reverse().forEach((c,i)=>later(1.2+i*.19+rand(0,.06),()=>{
    if(!shapes.has(c))return;
    const m=c.p[c.p.length>>1],px=m.x,py=m.y;
    shatter(c,6);
    for(let k=0;k<22;k++)spark(px,py,rand(-7,7),rand(-7,5),pick(['#e9bc4a','#f3f1ea']),{fade:.05,w:1.5});
    Object.assign(flash,{x:px,y:py,c:'#e9bc4a'});
    track(gsap.fromTo(flash,{a:.4},{a:0,duration:.18,overwrite:true}));
    bang(.3,3500,.12);
  }));
  later(1.4+count*.19,()=>shatter(cord,2));
}

function spellName(){
  const o=document.createElement('canvas');o.width=W;o.height=H;
  const g=o.getContext('2d');
  let fs=Math.min(W/4.4,210);
  const font=()=>`800 ${fs}px 'Shippori Mincho', serif`;
  g.font=font();
  const w=g.measureText(NAME).width;
  if(w>W*.9){fs*=W*.9/w;g.font=font()}
  g.textAlign='center';g.textBaseline='middle';g.fillText(NAME,W/2,H*.4);
  const data=g.getImageData(0,0,W,H).data,step=Math.max(4,Math.round(fs/26)),pts=[];
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step)
    if(data[(y*W+x)*4+3]>128)pts.push([x,y,pick(['#e9bc4a','#e9bc4a','#f3f1ea'])]);
  const s=shape(pts,{size:Math.max(2,step*.6),from:()=>[W/2,H*.4]});
  bang(.35,600,1.2);
  track(gsap.to(dim,{a:.86,duration:.5}));
  later(3.2,()=>track(gsap.to(dim,{a:0,duration:.9})));
  later(3.2,()=>shatter(s,1.5));
}

/* ---------- the show ---------- */
function start(){
  show=true;label();wake();
  const a=makeLauncher(Math.max(62,W*.1),1),b=makeLauncher(W-Math.max(62,W*.1),-1);
  crackerString(W-(small?38:W*.07));
  for(let i=0;i<8;i++)later(1.3+i*.55,()=>fire(i%2?b:a));
  for(let i=0;i<10;i++)later(6+i*.14,()=>fire(i%2?b:a,TYPES[i%TYPES.length]));
  later(8,()=>{shatter(a,4);shatter(b,4)});
  later(8.6,spellName);
  later(12.5,()=>{show=false;label()});
}
function stop(){
  jobs.forEach(t=>t.kill());jobs.clear();
  sparks.length=0;rockets.clear();shapes.clear();flash.a=dim.a=0;
  show=false;label();sleep();
}

/* ---------- drawing ---------- */
function tick(time,delta){
  const k=Math.min(delta/16.67,3);
  cx.clearRect(0,0,W,H);
  if(dim.a>.01){cx.globalAlpha=dim.a;cx.fillStyle='#0a0a12';cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  cx.globalCompositeOperation=day()?'source-over':'lighter';cx.lineCap='round';
  if(flash.a>.01){
    const g=cx.createRadialGradient(flash.x,flash.y,0,flash.x,flash.y,240);
    g.addColorStop(0,flash.c);g.addColorStop(1,'transparent');
    cx.globalAlpha=flash.a*.5;cx.fillStyle=g;cx.fillRect(flash.x-240,flash.y-240,480,480);
  }
  rockets.forEach(r=>{
    for(let i=0;i<2;i++)spark(r.x+rand(-2,2),r.y+rand(0,8),rand(-.4,.4),rand(.5,2),i?'#e9bc4a':r.color,{fade:.05,w:1.5});
    cx.globalAlpha=1;cx.fillStyle=tone('#fff');cx.beginPath();cx.arc(r.x,r.y,3,0,7);cx.fill();
  });
  for(let i=sparks.length-1;i>=0;i--){
    const p=sparks[i],f=push(p.x,p.y,1.6);
    if(f){p.vx+=f[0]*k;p.vy+=f[1]*k}
    const drag=Math.pow(p.drag,k);
    p.vx*=drag;p.vy=p.vy*drag+p.g*k;p.x+=p.vx*k;p.y+=p.vy*k;p.life-=p.fade*k;
    if(p.life<=0||p.y>H+20){
      sparks[i]=sparks[sparks.length-1];sparks.pop();
      if(p.crackle&&Math.random()<.5)for(let j=0;j<3;j++)spark(p.x,p.y,rand(-2,2),rand(-2,2),'#f3f1ea',{fade:.07,w:1.5});
      continue;
    }
    cx.globalAlpha=Math.min(1,p.life*1.6);cx.strokeStyle=tone(p.color);cx.lineWidth=p.w;
    cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*p.tail-.1,p.y-p.vy*p.tail);cx.stroke();
  }
  cx.globalCompositeOperation='source-over';
  shapes.forEach(s=>s.p.forEach(p=>{
    const x=p.x+s.dx,y=p.y+s.dy,f=push(x+p.ox,y+p.oy,4);
    if(f){p.vx+=f[0]*k;p.vy+=f[1]*k}
    p.vx=(p.vx-p.ox*.06*k)*Math.pow(.84,k);p.vy=(p.vy-p.oy*.06*k)*Math.pow(.84,k);
    p.ox+=p.vx*k;p.oy+=p.vy*k;
    cx.globalAlpha=s.alpha;cx.fillStyle=dim.a>.01?p.color:tone(p.color);
    cx.fillRect(x+p.ox-s.size/2,y+p.oy-s.size/2,s.size,s.size);
  }));
  cx.globalAlpha=1;
  if(!show&&!sparks.length&&!rockets.size&&!shapes.size&&flash.a<=.01&&dim.a<=.01)sleep();
}
// the loop only runs while there is something to draw
function wake(){if(!running){running=true;gsap.ticker.add(tick)}}
function sleep(){running=false;gsap.ticker.remove(tick);cx.clearRect(0,0,W,H)}

/* ---------- controls ---------- */
const btn=document.createElement('button');btn.type='button';btn.className='tool';
tools.appendChild(btn);
function label(){btn.textContent=show?'Stop show':'Fireworks';btn.setAttribute('aria-pressed',show)}
label();
btn.addEventListener('click',()=>show?stop():start());
// click or tap on empty space sends one sky shot there
document.addEventListener('click',e=>{
  if(e.target.closest('a,button,summary,details,input,select,textarea,label,form,dialog,canvas,header,.next,.loader,#term-log'))return;
  if(String(getSelection()))return;
  launch(e.clientX+rand(-60,60),H+10,e.clientX,Math.min(e.clientY,H-60));
});
})();
