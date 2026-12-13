// Falling ginkgo leaves and wisteria petals that react to the pointer,
// GSAP scroll effects and Lenis smooth scrolling. Parts are skipped if a library did not load.
(function(){
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=innerWidth<760;
const root=document.documentElement;

const cv=document.createElement('canvas');cv.id='field';cv.setAttribute('aria-hidden','true');
document.body.prepend(cv);
const cx=cv.getContext('2d');
let W=0,H=0,gold='#e9bc4a',violet='#b89ae8';
function colours(){
  const s=getComputedStyle(root);
  gold=s.getPropertyValue('--ginkgo').trim()||gold;violet=s.getPropertyValue('--wisteria').trim()||violet;
}
function size(){
  const d=Math.min(devicePixelRatio||1,1.5);
  W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
}
colours();size();

const violetPage=root.dataset.cam==='B';
const leaves=Array.from({length:small?16:36},(_,i)=>({
  x:Math.random()*W,y:Math.random()*H,s:4+Math.random()*7,fall:.18+Math.random()*.45,
  rot:Math.random()*6.28,spin:(Math.random()-.5)*.012,phase:Math.random()*6.28,
  violet:violetPage?i%5!==0:i%5===0,vx:0,vy:0
}));

const ptr={x:-999,y:-999};
addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType==='touch')ptr.x=ptr.y=-999});

function ginkgo(s){
  cx.beginPath();cx.moveTo(0,s*.55);
  cx.quadraticCurveTo(-s*1.25,s*.15,-s,-s*.45);
  cx.quadraticCurveTo(-s*.45,-s*.95,-s*.08,-s*.35);
  cx.lineTo(s*.08,-s*.35);
  cx.quadraticCurveTo(s*.45,-s*.95,s,-s*.45);
  cx.quadraticCurveTo(s*1.25,s*.15,0,s*.55);
  cx.fill();
  cx.beginPath();cx.moveTo(0,s*.5);cx.lineTo(s*.12,s*1.15);cx.stroke();
}
function draw(t,k){
  cx.clearRect(0,0,W,H);
  cx.globalAlpha=.42;cx.lineWidth=1;
  for(const p of leaves){
    const dx=p.x-ptr.x,dy=p.y-ptr.y,d=Math.hypot(dx,dy);
    if(d<140&&d>0){const f=(1-d/140)*.9;p.vx+=dx/d*f*k;p.vy+=dy/d*f*k;p.rot+=f*.1*k}
    p.vx*=Math.pow(.94,k);p.vy*=Math.pow(.94,k);
    p.x+=(Math.sin(t/1400+p.phase)*.35+p.vx)*k;p.y+=(p.fall+p.vy)*k;p.rot+=p.spin*k;
    if(p.y>H+20){p.y=-20;p.x=Math.random()*W}
    if(p.x<-20)p.x=W+20;else if(p.x>W+20)p.x=-20;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);
    cx.scale(1,.55+.45*Math.abs(Math.sin(t/900+p.phase)));
    cx.fillStyle=cx.strokeStyle=p.violet?violet:gold;
    if(p.violet){cx.beginPath();cx.ellipse(0,0,p.s*.9,p.s*.45,0,0,7);cx.fill()}else ginkgo(p.s);
    cx.restore();
  }
  cx.globalAlpha=1;
}
let prev=0;
function frame(t){
  const k=prev?Math.min((t-prev)/16.67,3):1;prev=t;
  draw(t,k);requestAnimationFrame(frame);
}
addEventListener('resize',()=>{size();if(calm)draw(0,0)});
new MutationObserver(()=>{colours();if(calm)draw(0,0)}).observe(root,{attributes:true,attributeFilter:['data-theme']});
if(calm){draw(0,0);return}
requestAnimationFrame(frame);

if(window.Lenis){
  const lenis=new Lenis({duration:1.1,smoothWheel:true});
  const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
  const pal=document.getElementById('pal');if(pal)pal.setAttribute('data-lenis-prevent','');
  const log=document.getElementById('term-log');if(log)log.setAttribute('data-lenis-prevent','');
  if(window.ScrollTrigger)lenis.on('scroll',ScrollTrigger.update);
}

if(window.gsap&&window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.sec>h2, h1.page').forEach(h=>{
    if(h.hasAttribute('data-rise'))h.removeAttribute('data-rise'),h.classList.remove('wait');
    gsap.from(h,{yPercent:40,skewY:5,opacity:0,duration:1.2,ease:'power4.out',scrollTrigger:{trigger:h,start:'top 90%'}});
  });
  // numbers count up when they scroll into view
  gsap.utils.toArray('.nums b').forEach(b=>{
    const text=b.textContent,m=text.match(/\d+/);if(!m)return;
    const o={v:0};
    gsap.to(o,{v:+m[0],duration:1.8,ease:'power2.out',scrollTrigger:{trigger:b,start:'top 90%',once:true},onUpdate:()=>b.textContent=text.replace(m[0],Math.round(o.v))});
  });
  const marq=document.querySelector('.marq');
  if(marq)gsap.fromTo(marq,{rotate:-2.5,scale:1.05},{rotate:2.5,ease:'none',scrollTrigger:{trigger:marq,start:'top bottom',end:'bottom top',scrub:1}});
}
})();
