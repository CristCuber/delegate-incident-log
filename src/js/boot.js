$('ver').textContent=RELEASE;
fetch('regs.json').then(r=>r.json()).then(j=>{R=j;RT=Object.fromEntries(j);paint();if($('rq').value)hits()}).catch(()=>{});
/* opens with no connection */
if(isSecureContext&&navigator.serviceWorker){
  navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.ready.then(()=>{offl=true;status()})
}
L=load(KEY)||fresh();loadP();try{raw=localStorage.getItem(KEY)||''}catch{}
d={...blank(),...L.draft};
/* an empty form left by the version before had Noteworthy as its place */
if(!d.id&&!begun())d.dest='common';
if(begun()||L.jot)skip=true;
chips();fold();fill();sides();if(canPic&&raw&&load(KEY))sweep();
let l0;try{l0=localStorage.getItem(KEY+'-lang')}catch{}setLang(l0==='th'?'th':'en');
fromWidget();
