(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.body.dataset.root||'';
const wipe=$('#wipe');
wipe.append(document.createElement('i'),document.createElement('i'));
const isFilm=document.body.classList.contains('film-page');
// block wipe between pages
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(calm||!a||a.target||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  const h=a.getAttribute('href');
  if(!h||h[0]==='#'||/^(mailto:|https?:)/.test(h))return;
  e.preventDefault();wipe.classList.add('cover');setTimeout(()=>location.href=a.href,480);
});
addEventListener('pageshow',e=>{if(e.persisted)document.documentElement.classList.remove('enter');wipe.classList.remove('cover')});
const head=$('header');
function measure(){document.documentElement.style.setProperty('--head',head.offsetHeight+'px')}
measure();addEventListener('resize',measure);
// rise on scroll; content stays visible unless it starts below the fold
if(!calm){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}),{threshold:.15});
  $$('[data-rise], .proj li, .more a, .time li, .tools div').forEach((el,i)=>{el.setAttribute('data-rise','');el.classList.add('wait');el.style.transitionDelay=(i%4*.09)+'s';io.observe(el)});
}

// cursor, mouse only
if(!calm&&matchMedia('(pointer:fine)').matches){
  const c=$('#cur'),r=$('#ring');let x=-99,y=-99,rx=-99,ry=-99;
  addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;document.documentElement.classList.add('hascur');c.style.transform=`translate(${x}px,${y}px)`;r.classList.toggle('big',!!e.target.closest('a,button,summary'))});
  document.documentElement.addEventListener('mouseleave',()=>document.documentElement.classList.remove('hascur'));
  (function f(){rx+=(x-rx)*.18;ry+=(y-ry)*.18;r.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(f)})();
}

// magnetic buttons, mouse only
if(!calm&&matchMedia('(pointer:fine)').matches)$$('[data-magnetic]').forEach(el=>{
  el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.2}px,${(e.clientY-r.top-r.height/2)*.3}px)`});
  el.addEventListener('mouseleave',()=>el.style.transform='');
});

// progress bar and back to top
const progress=()=>{if(!$('#bar'))return;const m=document.documentElement.scrollHeight-innerHeight;$('#bar').style.transform=`scaleX(${m>0?scrollY/m:0})`};
addEventListener('scroll',progress,{passive:true});progress();
if($('#top'))$('#top').onclick=()=>scrollTo({top:0,behavior:calm?'auto':'smooth'});

// day and night colours; the film is always night
function theme(t){document.documentElement.dataset.theme=t;if($('#themeb'))$('#themeb').textContent=t==='day'?'Night mode':'Day mode';try{localStorage.setItem('theme',t)}catch(_){}}
const flip=()=>theme(document.documentElement.dataset.theme==='day'?'night':'day');
if($('#themeb'))$('#themeb').onclick=flip;
try{if(!isFilm&&localStorage.getItem('theme')==='day')theme('day')}catch(_){}

// quick menu
const open=u=>()=>{const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.click()};
const go=n=>()=>location.href=root+n+'.html';
const acts=[['Home, the film','index','刀'],['Overview','overview','概要'],['Work','work','作品'],['About','about','原点'],['Skills','skills','道具'],['Resume','resume','経歴'],
 ['Certificates','certificates','免状'],['Lab','lab','実験'],['Blog','blog','随筆'],['Now','now','現在'],['FAQ','faq','問答'],['Glossary','glossary','辞典'],['Contact','contact','仕官']]
 .map(([n,f,k])=>['Go to '+n,go(f),k]);
acts.push(['Open GitHub',open('https://github.com/aaryanp2903')],['Open LinkedIn',open('https://www.linkedin.com/in/aryanpatil2903')],
 ['Open résumé',open('https://aaryanp2903.github.io/AryanPatil_Resume.pdf')]);
if(!isFilm)acts.push(['Switch day and night',flip]);
const pal=$('#pal'),q=$('#palq');
function list(){$('#pall').textContent='';acts.filter(a=>a[0].toLowerCase().includes(q.value.toLowerCase())).forEach(([l,fn,k])=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=l;if(k){const j=document.createElement('span');j.textContent=k;j.setAttribute('aria-hidden','true');b.appendChild(j)}b.onclick=()=>{pal.close();fn()};li.appendChild(b);$('#pall').appendChild(li)})}
function openPal(){if(pal.open)return pal.close();q.value='';list();pal.showModal();q.focus()}
if($('#palb'))$('#palb').onclick=openPal;q.oninput=list;
q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const b=$('#pall button');if(b)b.click()}};
pal.addEventListener('click',e=>{if(e.target===pal)pal.close()});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal()}});

})();
