(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.body.dataset.root||'';
// scramble project names on hover
if(!calm)$$('[data-scramble]').forEach(h=>{
  const t=h.textContent;let iv;
  h.parentElement.addEventListener('mouseenter',()=>{
    clearInterval(iv);let f=0;
    iv=setInterval(()=>{f++;h.textContent=[...t].map((c,i)=>i<f/2||c===' '?c:'01<>/_#'[Math.random()*7|0]).join('');if(f>=t.length*2){clearInterval(iv);h.textContent=t}},28);
  });
});

// project filters
const F=[['all','All'],['llm','Language models'],['rag','Retrieval'],['vision','Vision'],['ml','Classic ML'],['web','With a web app']];
function filter(f){
  $$('.proj > li').forEach(li=>{const on=f==='all'||li.dataset.tags.split(' ').includes(f);li.hidden=!on;if(on)li.classList.remove('wait')});
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));
  if(f!=='all'){const d=$('.proj > li:not([hidden]) details');if(d)d.open=true}
}
F.forEach(([f,l])=>{const b=document.createElement('button');b.type='button';b.className='tool';b.dataset.f=f;b.textContent=l;b.onclick=()=>filter(f);$('.filters').appendChild(b)});
filter('all');
const wanted=location.hash.slice(1);if(F.some(x=>x[0]===wanted))filter(wanted);

})();
