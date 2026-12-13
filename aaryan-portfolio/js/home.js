(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.body.dataset.root||'';
// hero letters, grouped by word so lines never break mid-word
let n=0;
$$('[data-split]').forEach(el=>{
  const words=el.textContent.split(' ');el.textContent='';
  words.forEach((w,i)=>{
    const s=document.createElement('span');s.style.display='inline-block';s.style.whiteSpace='nowrap';
    [...w].forEach(c=>{const x=document.createElement('span');x.className='ch';x.textContent=c;x.style.animationDelay=(n++*.035)+'s';s.appendChild(x)});
    el.appendChild(s);if(i<words.length-1)el.append(' ');
  });
});

// 3D memory: 24 blocks fit on the card, anything above spills out
const cv=$('#gpu'),cx=cv.getContext('2d'),story=$('#story');
const BITS=[32,16,8,4];
const notes={32:'Does not fit. Twice the size of the card.',16:'Fills the whole card, with nothing left over.',8:'Fits, using half the card.',4:'Fits, with room left to train adapters.'};
const blocks=[];
for(let i=0;i<48;i++){const l=i/12|0,k=i%12;blocks.push({x:k%4-1.5,y:l+(l>1?.55:0)-1.8,z:(k/4|0)-1,v:1})}
let bits=32,mx=0,my=0,raf=0,t0=0;
function setBits(b){
  bits=b;const gb=3*b/8;$('#gb').textContent=gb+' GB';$('#verdict').textContent=notes[b];
  $$('.bits button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b==b));
  if(calm)draw(0);
}
const FACES=[[0,1,2,3,.62],[5,4,7,6,.62],[4,0,3,7,.45],[1,5,6,2,.45],[3,2,6,7,1],[4,5,1,0,.3]];
function draw(t){
  const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d)}
  if(cv.height!==Math.round(h*d)){cv.height=Math.round(h*d)}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,w,h);
  const ay=-.62+(calm?0:Math.sin(t/3200)*.28)+mx*.45, ax=-(.42+my*.18);
  const sy=Math.sin(ay),cy=Math.cos(ay),sx=Math.sin(ax),co=Math.cos(ax);
  const S=Math.min(w/6.4,h/7.4);
  const pr=(x,y,z)=>{const X=x*cy+z*sy,Z=-x*sy+z*cy,Y=y*co-Z*sx,D=y*sx+Z*co,f=14/(14+D);return[w/2+X*S*f,h/2-Y*S*f,D]};
  const used=bits*3/8*4;
  const box=(x,y,z,a,b,c)=>[[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c],[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]].map(v=>pr(x+v[0],y+v[1],z+v[2]));
  // outline of the 6 GB card
  const card=box(0,-1.3,0,2.1,1.05,1.6);
  const line=getComputedStyle(cv).color;cx.strokeStyle=line;cx.globalAlpha=.5;cx.lineWidth=1;cx.beginPath();
  [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(e=>{cx.moveTo(card[e[0]][0],card[e[0]][1]);cx.lineTo(card[e[1]][0],card[e[1]][1])});cx.stroke();cx.globalAlpha=1;
  blocks.map((b,i)=>{
    b.v+=((i<used?1:0)-b.v)*(calm?1:.09);
    const spill=i>=24, lift=(1-b.v)*1.2+(spill&&!calm?Math.sin(t/600+i)*.07:0);
    return{b,spill,p:box(b.x,b.y+lift,b.z,.4,.4,.4),d:pr(b.x,b.y+lift,b.z)[2]}
  }).sort((a,b)=>b.d-a.d).forEach(o=>{
    const v=o.b.v;if(v<.02)return;
    FACES.forEach(f=>{
      const q=f.slice(0,4).map(n=>o.p[n]);
      const area=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]);
      if(area>=0)return;
      const k=f[4];
      cx.globalAlpha=v*(o.spill?.55:1);
      cx.fillStyle=`rgb(${Math.round(90+165*k)},${Math.round(55+142*k)},${Math.round(40+21*k)})`;
      cx.beginPath();q.forEach((c,n)=>n?cx.lineTo(c[0],c[1]):cx.moveTo(c[0],c[1]));cx.closePath();cx.fill();
      cx.setLineDash(o.spill?[4,3]:[]);cx.strokeStyle=o.spill?line:'#14121c';cx.stroke();cx.setLineDash([]);
    });
    cx.globalAlpha=1;
  });
}
function loop(t){draw(t);raf=requestAnimationFrame(loop)}
new IntersectionObserver(([e])=>{cancelAnimationFrame(raf);if(e.isIntersecting&&!calm)raf=requestAnimationFrame(loop);else if(calm)draw(0)}).observe(cv);
addEventListener('resize',()=>{if(calm)draw(0)});
addEventListener('pointermove',e=>{if(calm||e.pointerType==='touch')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
const range=()=>story.offsetHeight-story.firstElementChild.offsetHeight;
let step=0;
addEventListener('scroll',()=>{
  if(range()<=0||!story.offsetHeight)return;
  const p=Math.max(0,Math.min(.999,scrollY/range())),n=p*4|0;
  if(n!==step){step=n;setBits(BITS[n])}
},{passive:true});
$$('.bits button').forEach(x=>x.addEventListener('click',()=>{
  const b=+x.dataset.b,n=BITS.indexOf(b);step=n;setBits(b);
  if(range()>0)scrollTo({top:n?(n+.3)/4*range():0,behavior:calm?'auto':'smooth'});
}));
setBits(32);

// tool marquee, doubled for a seamless loop
const tools=['QLoRA','LLaMA 3.2','LangChain','MediaPipe','PEFT','FAISS','OpenCV','Gradio'];
$('#marq').innerHTML=[...tools,...tools].map(x=>`<span>${x}</span>`).join('');

})();
