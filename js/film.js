// Home page film: scroll-scrubbed frames, captions and HUD.
(function(){
'use strict';
const $=id=>document.getElementById(id);
if(!$('track'))return;
const TOTAL=384, BASE='https://thinkingods.com/demos/zanshin/frames/';
// [first frame, end frame, colour (A ginkgo, B wisteria), side, kanji, title, gloss, line, label]
const CH=[
  [0,36,'A','left','原点','First code','Written on a phone','I had no laptop then. Today I have one, and I try to get everything out of it.','My story'],
  [36,66,'B','right','修行','Education','B.E. CSE (AI & ML), ongoing','At VIMEET, after an AI and ML diploma at 77.59%, first class with distinction.','Training'],
  [66,132,'A','left','医学','MedLLM','LLaMA 3.2 3B · QLoRA · Gradio','Fine-tuned on medical questions and answers in under 4 GB of video memory.','Fine-tuned model'],
  [132,167,'B','right','手話','SignTalkAI','MediaPipe · CNN · Flask','Translates sign language from a live camera in under 100 ms per frame.','Computer vision'],
  [167,212,'A','left','相場','StockBot','LangChain · Gemini API · Flask','Several agents fetch financial data and answer with a structured comparison.','Multi-agent RAG'],
  [212,238,'A','left','選別','Spam Classifier','TF-IDF · Scikit-learn','An email filter tuned for precision, so real messages are rarely marked as spam.','Machine learning'],
  [238,292,'B','right','予測','Marks Predictor','Regression · Flask','Predicts student marks, taken from raw data to a working web form.','Regression'],
  [292,340,'A','left','道具','Toolkit','Python · LangChain · OpenCV','Also PEFT, Hugging Face, TensorFlow, FAISS, Docker and Git.','Skills'],
  [340,384,'B','right','仕官','Hire me','LLM and AI/ML roles','Navi Mumbai or Pune, hybrid or remote. Questions about a project are welcome too.','Contact']
];
// where each shot leads
const LINKS=[
  ['about.html','My story'],
  ['resume.html','Full resume'],
  ['projects/medllm.html','Open case study'],
  ['projects/signtalkai.html','Open case study'],
  ['projects/stockbot.html','Open case study'],
  ['projects/spam-classifier.html','Open case study'],
  ['projects/marks-predictor.html','Open case study'],
  ['skills.html','All skills'],
  ['contact.html','Get in touch']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=matchMedia('(max-width:719px)');

/* ---------- build captions and rail ---------- */
const caps=CH.map((c,i)=>{
  const [,,cam,side,kanji,title,gloss,line,label]=c;
  const el=document.createElement('section');el.className='cap '+side;
  let n=0; // letters grouped by word, so long names wrap between words
  const letters=title.split(' ').map(w=>`<span class="word" aria-hidden="true">${[...w].map(ch=>`<span class="ch" style="--i:${n++}">${ch}</span>`).join('')}</span>`).join(' ');
  el.innerHTML=`<p class="kj" aria-hidden="true">${kanji}</p><div>
    <p class="shot"><b>Shot 0${i+1}</b> / 09 · ${label}</p><span class="rule"></span>
    <h2 aria-label="${title}">${letters}</h2>
    <p class="gloss">${gloss}</p><p class="line">${line}</p><a class="go" href="${LINKS[i][0]}">${LINKS[i][1]} →</a></div>`;
  el.inert=true;
  $('caps').appendChild(el);return el;
});
const ticks=CH.map(c=>{const t=document.createElement('i');if(c[2]==='B')t.className='b';$('rail').appendChild(t);return t});

/* ---------- grain ---------- */
if(!reduced){
  const n=document.createElement('canvas');n.width=n.height=160;
  const g=n.getContext('2d'),d=g.createImageData(160,160);
  for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}
  g.putImageData(d,0,0);$('grain').style.backgroundImage=`url(${n.toDataURL()})`;
}

/* ---------- canvas ---------- */
const stage=$('stage'),track=$('track'),cv=$('film'),cx=cv.getContext('2d');
let W=0,H=0,dirty=true;
function resize(){
  W=stage.clientWidth;H=stage.clientHeight;
  const d=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(W*d);cv.height=Math.round(H*d);
  dirty=true;
}
addEventListener('resize',resize);resize();
function paint(src){
  const iw=src.naturalWidth||src.width,ih=src.naturalHeight||src.height;
  const cw=cv.width,ch=cv.height;
  // landscape: cover. portrait: at least 58% of the height, sides cropped
  const s=ch>cw?Math.max(cw/iw,.58*ch/ih):Math.max(cw/iw,ch/ih);
  cx.clearRect(0,0,cw,ch);
  cx.imageSmoothingQuality='high';
  cx.drawImage(src,(cw-iw*s)/2,(ch-ih*s)/2,iw*s,ih*s);
}

/* ---------- stand-in scene, only if the footage cannot be loaded ---------- */
const seeds=Array.from({length:80},()=>[Math.random(),Math.random(),Math.random()]);
function scene(f){
  const cw=cv.width,ch=cv.height,c=Math.max(0,CH.findIndex(x=>f>=x[0]&&f<x[1]));
  const gold=CH[c][2]==='A',t=(f-CH[c][0])/(CH[c][1]-CH[c][0]);
  const sky=cx.createLinearGradient(0,0,0,ch);
  sky.addColorStop(0,'#0b0a14');sky.addColorStop(.62,gold?'#5c4214':'#3a2660');sky.addColorStop(1,'#0a0a10');
  cx.globalAlpha=1;cx.fillStyle=sky;cx.fillRect(0,0,cw,ch);
  const r=Math.min(cw,ch)*.34,mx=cw*(gold?.66:.34),my=ch*.45;
  const moon=cx.createRadialGradient(mx,my,0,mx,my,r);
  moon.addColorStop(0,gold?'rgba(246,217,138,.85)':'rgba(217,200,255,.8)');moon.addColorStop(.6,gold?'rgba(233,188,74,.28)':'rgba(184,154,232,.28)');moon.addColorStop(1,'rgba(0,0,0,0)');
  cx.fillStyle=moon;cx.fillRect(mx-r,my-r,r*2,r*2);
  cx.fillStyle=gold?'#e9bc4a':'#b89ae8';
  const unit=Math.min(cw,ch)/400;
  seeds.forEach(([a,b,s])=>{
    const x=((a+Math.sin(f/26+s*6)*.02)%1)*cw,y=((b+f*(.0016+s*.003))%1)*ch;
    cx.globalAlpha=.25+s*.6;cx.beginPath();cx.ellipse(x,y,(3+s*6)*unit,(1.5+s*3)*unit,f/20+a*6,0,7);cx.fill();
  });
  cx.globalAlpha=.13;cx.fillStyle='#f3f1ea';cx.textAlign='center';cx.textBaseline='middle';
  cx.font=`${ch*.34}px 'Yuji Boku',serif`;cx.fillText(CH[c][4],cw/2,ch/2);
  cx.globalAlpha=Math.sin(Math.PI*Math.min(1,Math.max(0,t)))*.8;cx.strokeStyle='#f3f1ea';cx.lineWidth=2*unit;
  cx.beginPath();cx.moveTo(cw*(gold?-.05:1.05),ch*(.72-t*.1));cx.lineTo(cw*(gold?t*1.15:1-t*1.15),ch*(.72-t*.55));cx.stroke();
  cx.globalAlpha=1;
}

/* ---------- loading: coarse to fine, 8 in flight ---------- */
const imgs=new Array(TOTAL),ready=new Uint8Array(TOTAL);
const order=[],seen=new Set();
[32,16,8,4,2,1].forEach(step=>{for(let i=0;i<TOTAL;i+=step)if(!seen.has(i)){seen.add(i);order.push(i)}});
let next=0,settled=0,failed=0,loaded=0,loaderGone=false,lenis=null;
const noFootage=()=>loaded===0&&failed>=8;
function pump(){
  if(next>=order.length)return;
  const i=order[next++],im=new Image();
  im.decoding='async';
  im.onload=()=>{imgs[i]=im;ready[i]=1;loaded++;dirty=true;done()};
  im.onerror=()=>{failed++;done()};
  im.src=BASE+'f'+String(i).padStart(3,'0')+'.webp';
}
function done(){
  settled++;
  const p=Math.round(settled/TOTAL*100);
  $('pct').textContent=String(p).padStart(3,'0');
  $('pbar').style.transform=`scaleX(${settled/TOTAL})`;
  if(settled===TOTAL){
    hideLoader();
    if(failed===TOTAL)console.warn('Film frames could not be loaded from '+BASE+'. Showing the stand-in scene.');
  }else pump();
}
function hideLoader(){
  if(loaderGone)return;loaderGone=true;
  $('loader').classList.add('done');
  document.documentElement.classList.remove('loading');
  if(lenis)lenis.start();
  if(cameBack){
    let y=0;try{y=+sessionStorage.getItem('filmY')||0}catch(_){}
    if(y){if(lenis)lenis.scrollTo(y,{immediate:true,force:true});else scrollTo(0,y)}
  }
}

/* ---------- decoded window ---------- */
const bitmaps=new Map(),decoding=new Set();
let drawn=-1,dir=1,lastFrame=0;
const canBitmap='createImageBitmap' in window;
function windowSize(){return phone.matches?[10,4]:[16,6]}
function inWindow(i,cur){
  const [ahead,behind]=windowSize(),d=(i-cur)*dir;
  return d<=ahead&&d>=-behind;
}
function manage(cur){
  bitmaps.forEach((b,i)=>{if(i!==drawn&&!inWindow(i,cur)){b.close();bitmaps.delete(i)}});
  const [ahead,behind]=windowSize();
  const want=[cur];
  for(let k=1;k<=ahead;k++)want.push(cur+k*dir);
  for(let k=1;k<=behind;k++)want.push(cur-k*dir);
  for(const i of want){
    if(decoding.size>=4)break;
    if(i<0||i>=TOTAL||!ready[i]||bitmaps.has(i)||decoding.has(i))continue;
    decoding.add(i);
    createImageBitmap(imgs[i]).then(b=>{
      decoding.delete(i);
      if(inWindow(i,lastFrame))bitmaps.set(i,b);else b.close();
    },()=>decoding.delete(i));
  }
}
function render(cur){
  if(noFootage()){if(cur!==drawn||dirty){scene(cur);drawn=cur;dirty=false}return}
  if(canBitmap)manage(cur);
  let best=-1,dist=1e9;
  bitmaps.forEach((_,i)=>{const d=Math.abs(i-cur);if(d<dist){dist=d;best=i}});
  // nothing decoded nearby (first paint, long jump): use the closest loaded image
  if(best<0||dist>3){
    for(let d=0;d<Math.min(dist,TOTAL);d++){
      const i=ready[cur-d]?cur-d:ready[cur+d]?cur+d:-1;
      if(i>=0){best=i;break}
    }
  }
  if(best<0||(best===drawn&&!dirty))return;
  paint(bitmaps.get(best)||imgs[best]);
  drawn=best;dirty=false;
}

/* ---------- scroll map ---------- */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const norm=(v,a,b)=>clamp((v-a)/(b-a));
const smooth=t=>t*t*(3-2*t);
const cubic=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const ease=t=>cubic(smooth(t));
const SLICE=(.925-.07)/9;

function state(p){
  let frame,ch,t=0;
  if(p<.07){frame=Math.floor(norm(p,0,.07)*3);ch=0}
  else if(p<.925){
    const s=(p-.07)/SLICE;ch=Math.min(8,Math.floor(s));t=s-ch;
    const a=ch===0?3:CH[ch][0],b=CH[ch][1];
    frame=Math.min(b-1,Math.floor(a+(b-a)*t));
  }else{frame=TOTAL-1;ch=8;t=1}
  return{frame,ch,on:p>=.07&&p<.925&&t>=.05&&t<=.9};
}
function band(p){
  const min=Math.max(14,H*.026);
  if(p>=.94)return{h:H+(2-H)*ease(norm(p,.94,.99)),open:1-ease(norm(p,.94,.99))};
  const e=ease(norm(p,.004,.07));
  return{h:min+(H-min)*e,open:e};
}

/* ---------- loop ---------- */
const root=document.documentElement.style,hero=$('hero'),outro=$('outro');
const blades=document.querySelectorAll('.blade');
let lastP=-1,lastH=0,shown=-1,hudFrame=-1,hudCh=-1,prevY=scrollY,prevT=0,vel=0,drift=null,tween=null;

function frameLoop(now){
  if(lenis)lenis.raf(now);
  if(tween)tween(now);

  const dt=prevT?Math.min(now-prevT,64):16.67;prevT=now;
  const y=scrollY;
  const raw=(y-prevY)*16.67/(dt||16.67);prevY=y;
  vel+=(clamp(raw,-60,60)-vel)*.12;
  if(Math.abs(vel)<.02)vel=0;
  const dr=reduced?0:+(vel*-.7).toFixed(1);
  if(dr!==drift){drift=dr;root.setProperty('--drift',dr+'px')}

  const range=track.offsetHeight-stage.offsetHeight;
  const p=clamp(range>0?-track.getBoundingClientRect().top/range:0);
  const s=state(p);

  if(p!==lastP||H!==lastH){
    lastP=p;lastH=H;
    const b=band(p);
    root.setProperty('--inset',((H-b.h)/2).toFixed(2)+'px');
    stage.style.setProperty('--band',b.h.toFixed(2)+'px');
    const edge=1-smooth(norm(b.open,.55,1));
    blades.forEach(el=>el.style.opacity=edge);
    const ho=1-smooth(norm(p,.008,.058));
    hero.style.opacity=ho;hero.style.visibility=ho?'visible':'hidden';
    const oo=smooth(norm(p,.955,.995));
    outro.style.opacity=oo;outro.style.visibility=oo?'visible':'hidden';
    const live=oo>.6;
    outro.inert=!live;outro.style.pointerEvents=live?'auto':'none';
  }

  const want=s.on?s.ch:-1;
  if(want!==shown){
    if(shown>=0){caps[shown].classList.remove('on');caps[shown].inert=true}
    if(want>=0){caps[want].classList.add('on');caps[want].inert=false}
    shown=want;
    $('scrim-l').classList.toggle('on',want>=0&&CH[want][3]==='left');
    $('scrim-r').classList.toggle('on',want>=0&&CH[want][3]==='right');
  }

  if(s.frame!==hudFrame){
    dir=s.frame<lastFrame?-1:1;lastFrame=hudFrame=s.frame;
    const two=n=>String(n).padStart(2,'0');
    $('tc').textContent=`00:00:${two(Math.floor(s.frame/24))}:${two(s.frame%24)}`;
    $('fr').textContent=`FR ${String(s.frame+1).padStart(3,'0')} / ${TOTAL}`;
  }
  if(s.ch!==hudCh){
    hudCh=s.ch;
    $('camname').textContent=CH[s.ch][8];
    $('cam').classList.toggle('cam-b',CH[s.ch][2]==='B');
    ticks.forEach((t,i)=>t.classList.toggle('cur',i===s.ch));
  }

  render(s.frame);
  requestAnimationFrame(frameLoop);
}

/* ---------- replay ---------- */
$('replay').addEventListener('click',()=>{
  const out=t=>1-Math.pow(1-t,3);
  if(lenis){lenis.scrollTo(0,{duration:3.2,easing:out});return}
  if(reduced){scrollTo(0,0);return}
  const from=scrollY;let start=0;
  const stop=()=>{tween=null;removeEventListener('wheel',stop);removeEventListener('touchstart',stop)};
  addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',stop,{passive:true});
  tween=now=>{
    start=start||now;const t=Math.min(1,(now-start)/3200);
    scrollTo(0,from*(1-out(t)));
    if(t===1)stop();
  };
});

/* ---------- start ---------- */
const cameBack=(performance.getEntriesByType('navigation')[0]||{}).type==='back_forward';
addEventListener('pagehide',()=>{try{sessionStorage.setItem('filmY',scrollY)}catch(_){}});
if('scrollRestoration' in history)history.scrollRestoration='manual';
scrollTo(0,0);
document.documentElement.classList.add('loading');
if(!reduced&&window.Lenis){
  lenis=new window.Lenis({lerp:.075,wheelMultiplier:.85,smoothWheel:true,syncTouch:false,autoRaf:false});
  lenis.stop();
}
for(let i=0;i<8;i++)pump();
setTimeout(hideLoader,25000);
requestAnimationFrame(frameLoop);
})();
