// optional click sounds, off until the visitor turns them on
(function(){
const box=document.querySelector('[data-tools]');
if(!box)return;
const b=document.createElement('button');b.type='button';b.className='tool';b.id='soundb';b.textContent='Sound off';b.setAttribute('aria-pressed','false');
box.appendChild(b);
let on=false,ac;
function beep(f){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.12);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.12)}
b.addEventListener('click',()=>{on=!on;try{ac=ac||new AudioContext();ac.resume()}catch(_){on=false}b.textContent=on?'Sound on':'Sound off';b.setAttribute('aria-pressed',on)});
document.addEventListener('click',e=>{if(on&&e.target.closest('a,button,summary'))beep(520)});
dispatchEvent(new Event('resize'));
})();
