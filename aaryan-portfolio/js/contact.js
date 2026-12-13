(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.body.dataset.root||'';
$('#copy').addEventListener('click',async e=>{
  const b=e.currentTarget;
  try{await navigator.clipboard.writeText('aaryanpatil2903@gmail.com');b.textContent='Email copied'}
  catch(_){b.textContent='Select the address above to copy'}
});

// message composer
const msg=()=>$('#f-msg').value+($('#f-name').value?'\n\n'+$('#f-name').value:'');
const link=()=>$('#f-mail').href='mailto:aaryanpatil2903@gmail.com?subject='+encodeURIComponent($('#f-topic').value)+'&body='+encodeURIComponent(msg());
$('#form').addEventListener('input',link);$('#form').addEventListener('submit',e=>e.preventDefault());link();
$('#f-copy').onclick=async()=>{try{await navigator.clipboard.writeText(msg());$('#f-note').textContent='Message copied. Paste it into an email to aaryanpatil2903@gmail.com.'}catch(_){$('#f-note').textContent="Couldn't copy. Select the text in the message box and copy it."}};
})();
