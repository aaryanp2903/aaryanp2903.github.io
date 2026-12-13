// Lab demos: real maths, run in the browser. They are not Aaryan's trained models.
(function(){
const $=s=>document.querySelector(s);
if(!$('#vram-p'))return;

// 1. memory calculator
function vram(){
  const p=+$('#vram-p').value,b=+$('#vram-b').value,card=+$('#vram-c').value,gb=p*b/8;
  $('#vram-out').textContent=`${p} billion weights at ${b}-bit need about ${+gb.toFixed(2)} GB. ${gb<card?'The weights fit on':'The weights do not fit on'} a ${card} GB card.`;
}
['#vram-p','#vram-b','#vram-c'].forEach(i=>$(i).addEventListener('input',vram));vram();

// 2. line fitting (least squares)
const cv=$('#reg'),cx=cv.getContext('2d');
let pts=[[1,35],[2,42],[3,50],[4,55],[6,70],[8,82]];
function reg(){
  cx.clearRect(0,0,600,360);
  const X=h=>40+h*54,Y=m=>330-m*3.1;
  cx.strokeStyle='rgba(243,241,234,.4)';cx.beginPath();cx.moveTo(40,10);cx.lineTo(40,330);cx.lineTo(590,330);cx.stroke();
  cx.fillStyle='#f3f1ea';cx.font='13px monospace';cx.fillText('hours studied (0 to 10)',250,352);cx.fillText('marks',4,12);
  pts.forEach(([h,m])=>{cx.fillStyle='#ffc53d';cx.beginPath();cx.arc(X(h),Y(m),6,0,7);cx.fill()});
  const n=pts.length,sx=pts.reduce((a,p)=>a+p[0],0),sy=pts.reduce((a,p)=>a+p[1],0),sxx=pts.reduce((a,p)=>a+p[0]*p[0],0),sxy=pts.reduce((a,p)=>a+p[0]*p[1],0),d=n*sxx-sx*sx;
  if(n<2||Math.abs(d)<1e-9){$('#reg-out').textContent='Add points at two different positions to fit a line.';return}
  const m=(n*sxy-sx*sy)/d,c=(sy-m*sx)/n;
  cx.save();cx.beginPath();cx.rect(40,10,550,320);cx.clip();
  cx.strokeStyle='#f3f1ea';cx.lineWidth=2;cx.beginPath();cx.moveTo(X(0),Y(c));cx.lineTo(X(10),Y(c+10*m));cx.stroke();cx.restore();cx.lineWidth=1;
  $('#reg-out').textContent=`marks = ${m.toFixed(2)} × hours ${c<0?'−':'+'} ${Math.abs(c).toFixed(2)}`;
}
function add(h,m){if(h>=0&&h<=10&&m>=0&&m<=100){pts.push([h,m]);reg()}}
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*360/r.height;add((x-40)/54,(330-y)/3.1)});
$('#reg-add').onclick=()=>add(1+Math.random()*8,20+Math.random()*70);
$('#reg-clear').onclick=()=>{pts=[];reg()};reg();

// 3. TF-IDF on a tiny example set
const DOCS=['win a free prize now','meeting moved to friday','free offer claim your prize','project report due friday'];
const words=t=>t.toLowerCase().match(/[a-z]+/g)||[];
function tfidf(){
  const w=words($('#tf-in').value),box=$('#tf-out');box.textContent='';
  [...new Set(w)].map(t=>{const tf=w.filter(x=>x===t).length/w.length,df=DOCS.filter(d=>words(d).includes(t)).length;return[t,tf*(Math.log((1+DOCS.length)/(1+df))+1)]})
  .sort((a,b)=>b[1]-a[1]).slice(0,8).forEach(([t,v])=>{const li=document.createElement('li'),i=document.createElement('i');li.textContent=`${t}  ${v.toFixed(2)}`;i.style.width=Math.min(100,v*100)+'%';li.appendChild(i);box.appendChild(li)});
}
$('#tf-in').addEventListener('input',tfidf);tfidf();

// 4. precision and recall on made-up scores
const SPAM=[.95,.9,.85,.8,.7,.6,.45,.3],HAM=[.75,.55,.4,.3,.25,.2,.15,.1,.08,.05];
function pr(){
  const t=+$('#pr-t').value,tp=SPAM.filter(x=>x>=t).length,fp=HAM.filter(x=>x>=t).length;
  $('#pr-out').textContent=`Threshold ${t.toFixed(2)}: precision ${tp+fp?Math.round(tp/(tp+fp)*100)+'%':'undefined'}, recall ${Math.round(tp/SPAM.length*100)}%. ${fp} real email${fp===1?'':'s'} wrongly flagged.`;
}
$('#pr-t').addEventListener('input',pr);pr();

// 5. terminal
const A={
  help:'Commands: about, projects, skills, education, certificates, contact, open <page>, clear',
  about:'Aaryan Patil, AI and ML developer from Pen, Maharashtra. Wrote his first code on a phone.',
  projects:'MedLLM, SignTalkAI, StockBot, Spam Classifier, Marks Predictor',
  skills:'Python, LLaMA 3.2, QLoRA, PEFT, LangChain, MediaPipe, OpenCV, TensorFlow, Scikit-learn, Flask',
  education:'B.E. CSE (AI & ML) at VIMEET, ongoing. Diploma in AI and ML, 2024 to 2026, 77.59%.',
  certificates:'AI and ML certification (Beep Careers), AI course (HP)',
  contact:'aaryanpatil2903@gmail.com · github.com/aaryanp2903'
};
const log=$('#term-log');
function say(t){const p=document.createElement('p');p.textContent=t;log.appendChild(p);log.scrollTop=log.scrollHeight}
$('#term').addEventListener('submit',e=>{
  e.preventDefault();const raw=$('#term-in').value.trim(),c=raw.toLowerCase();$('#term-in').value='';if(!c)return;
  if(c==='clear'){log.textContent='';return}
  say('> '+raw);
  const m=c.match(/^open (home|overview|work|about|skills|resume|blog|contact|certificates|now|faq|glossary)$/);
  if(m){location.href=(m[1]==='home'?'index':m[1])+'.html';return}
  say(Object.prototype.hasOwnProperty.call(A,c)?A[c]:'Unknown command. Type help.');
});
say(A.help);
})();
