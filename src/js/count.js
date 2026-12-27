/* the page Count. ed: its list is being edited */
let ed=false;
/* marks the subheading in view. jk: the one that was pressed, which may be too near the end of the page to reach the top. jy: where that left the page */
let jk='',jy=-1;const heads=()=>[...$('tops').querySelectorAll('[data-h],[data-tn]')],hk=x=>x.dataset.h||x.dataset.tn;
function spy(){
  if(tab!=='q'||!NQ.matches)return;if(Math.abs(scrollY-jy)>2)jk='';
  const y=$('jump').getBoundingClientRect().bottom+24,h=heads(),k=jk||hk(h.filter(x=>x.getBoundingClientRect().top<=y).pop()||h[0]||{dataset:{}});
  for(const b of $('jump').children)if(b.dataset.j===k){
    if(!b.hasAttribute('aria-current')){b.setAttribute('aria-current','true');swipeTo($('jump'),$('jump').scrollLeft,b)}
  }else b.removeAttribute('aria-current');
}
addEventListener('scroll',spy,{passive:true});
/* the subheadings to jump to, with their sums */
function paintJump(ty){
  const e=$('jump'),x=e.scrollLeft;
  e.innerHTML=topics().filter(t=>!t.hidden||ty.some(v=>v.topic===t.key)).map(t=>{
    const n=ty.filter(v=>v.topic===t.key).reduce((a,v)=>a+v.n,0);
    return`<button type="button" data-j="${esc(t.key)}">${esc(t.name)}${n?`<b>${n}</b>`:''}</button>`
  }).join('');
  e.scrollLeft=x;
}
/* one subheading with its lines. mine: its counts */
function topicBox(t,mine){
  if(t.hidden&&!mine.length)return'';
  const k=esc(t.key),off=n=>n?'':' disabled style="visibility:hidden"',own=tr(ed?'ln':'own');
  const head=ed
    ?`<div class="te"><input data-tn="${k}" aria-label="${tr('tn')}" value="${esc(t.name)}">`
      +`<input data-tc="${k}" aria-label="${tr('tc')}" maxlength="5" value="${esc(t.code)}"></div>`
    :`<div class="th"><h3 data-h="${k}">${esc(t.name)}</h3>`
      +`<button type="button" data-do="clr" data-k2="${k}" aria-label="${tr('ctl',esc(t.name))}"${off(mine.length)}>${tr('ct')}</button></div>`;
  const row=x=>{
    const n=mine.find(v=>v.text===x)?.n||0,at=`data-k2="${k}" data-x="${esc(x)}"`,fk=esc(tid(t.key,x));
    return`<div class="tl">`+(ed
      ?`<span>${esc(x)}</span><button type="button" data-do="rml" ${at} aria-label="${tr('rm',esc(x))}">×</button>`
      :`<button type="button" class="inc${n?' on':''}" data-do="inc" data-fk="i${fk}" ${at}><span>${esc(x)}</span><b>${n}</b></button>`
        +`<button type="button" data-do="dec" data-fk="d${fk}" ${at} aria-label="${tr('less',esc(x))}"${off(n)}>−</button>`)+'</div>'
  };
  return head+[...new Set([...t.lines,...mine.map(v=>v.text)])].map(row).join('')
    +`<form class="ta" data-addl="${k}"><input data-own="${k}" aria-label="${esc(t.name)}: ${own}" placeholder="${own}" autocomplete="off">`
    +`<button>${tr('addl')}</button></form>`
    +(ed?`<button type="button" data-do="rmt" data-k2="${k}" style="margin-top:8px">${tr('rmt')}</button>`:'')
}
/* the tabs too. While a line is being typed here the list is left alone, unless force */
function counts(force){
  paintTabs();const ty=tallies(),e=$('tops'),a=document.activeElement;
  $('qe').textContent=tr(ed?'qd':'qe');$('qc').hidden=ed;$('qc').disabled=!ty.length;paintJump(ty);
  if(!force&&a?.tagName==='INPUT'&&e.contains(a))return spy();
  const fk=e.contains(a)&&a.dataset.fk,typed=[...e.querySelectorAll('[data-own]')].map(e=>[e.dataset.own,e.value]),fo=a?.dataset?.own;
  e.innerHTML=topics().map(t=>topicBox(t,ty.filter(v=>v.topic===t.key))).join('')
    +(ed?`<form class="ta nt" data-addt><input aria-label="${tr('tnew')}" placeholder="${tr('tnew')}">`
      +`<input aria-label="${tr('tc')}" placeholder="${tr('tc')}" maxlength="5"><button>${tr('addl')}</button></form>`:'');
  for(const[k,v]of typed){const o=e.querySelector(`[data-own="${k}"]`);if(o)o.value=v}
  if(fo!==undefined)e.querySelector(`[data-own="${fo}"]`)?.focus();
  if(fk)e.querySelector(`[data-fk="${fk}"]`)?.focus();
  spy();
}
$('qe').addEventListener('click',()=>{ed=!ed;counts(true)});
/* Undo adds the old counts back, so taps made in between stay */
const clearN=(vs,m)=>{const o=vs.flatMap(v=>recsOf(v.topic,v.text));if(!o.length)return;o.forEach(([i])=>put(i,null));commit();counts(true);
  toast(m,()=>{o.forEach(([i,v])=>put(i,{...v,n:v.n+(L.items[i]?.n||0)}));commit();counts(true)})};
$('qc').addEventListener('click',()=>clearN(tallies(),tr('cad')));
/* adds to this browser's own count of a line. What it is short of when taking away comes off the other records */
const addN=(k,x,by)=>{
  const id=tid(k,x);let n=(L.items[id]?.n||0)+by;if(n>0)return put(id,{kind:'tally',comp:L.cur,topic:k,text:x,n});if(L.items[id])put(id,null);
  for(const[i,v]of recsOf(k,x)){if(!n)break;const m=Math.min(-n,v.n);put(i,v.n>m?{...v,n:v.n-m}:null);n+=m}};
$('tops').addEventListener('click',e=>{
  const b=e.target.closest('button'),s=b?.dataset;if(!s?.do)return;const t=topics().find(t=>t.key===s.k2);
  if(s.do==='inc'||s.do==='dec'){needComp();addN(s.k2,s.x,s.do==='inc'?1:-1);commit();return counts(true)}
  if(s.do==='clr')return clearN(tallies().filter(v=>v.topic===s.k2),tr('ctd',t.name));
  if(s.do==='rml'){
    const o=recsOf(s.k2,s.x),ls=t.lines;saveTopic(t,{lines:ls.filter(x=>x!==s.x)});o.forEach(([i])=>put(i,null));commit();counts(true);
    toast(tr('rmd'),()=>{saveTopic(t,{lines:ls});o.forEach(([i,v])=>put(i,v));commit();counts(true)})
  }
  if(s.do==='rmt'){
    if(tallies().some(v=>v.topic===s.k2)||incs().some(i=>i.topic===s.k2))return toast(tr('used'));saveTopic(t,{hidden:true});commit();
    counts(true);toast(tr('rmd'),()=>{saveTopic(t,{hidden:false});commit()})
  }
});
$('jump').addEventListener('click',e=>{
  const k=e.target.closest('button')?.dataset.j;if(!k)return;heads().find(x=>hk(x)===k)?.scrollIntoView();jk=k;jy=scrollY;spy()
});
const taken=(c,k)=>['a','c'].includes(c.toLowerCase())||topics().some(t=>!t.hidden&&t.key!==k&&t.code.toLowerCase()===c.toLowerCase());
$('tops').addEventListener('change',e=>{const{tn,tc}=e.target.dataset,k=tn||tc;if(!k)return;const v=e.target.value.trim(),t=topics().find(t=>t.key===k);
  if(!v||tc&&taken(v,k)){e.target.value=tn?t.name:t.code;return v&&toast(tr('dup'))}saveTopic(t,tn?{name:v}:{code:v});commit()});
$('tops').addEventListener('submit',e=>{e.preventDefault();const f=e.target,[a,c]=f.querySelectorAll('input'),v=a.value.trim();if(!v)return a.focus();
  if(f.dataset.addl){
    const k=f.dataset.addl,t=topics().find(t=>t.key===k),x=[...t.lines,...tallies().filter(z=>z.topic===k).map(z=>z.text)]
        .find(l=>l.toLowerCase()===v.toLowerCase())||v;
    if(!ed)needComp();if(!t.lines.includes(x))saveTopic(t,{lines:[...t.lines,x]});if(!ed)addN(k,x,1);
    a.value='';commit();counts(true);if(!ed)toast(`${x} (${sumOf(k,x)})`)}
  else{
    let code=c.value.trim()||v.split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,3);
    if(taken(code)){if(c.value.trim())return toast(tr('dup'));let n=98;while(taken(code+String.fromCharCode(n)))n++;code+=String.fromCharCode(n)}
    const all=topics();saveTopic({key:uidgen(),name:v,code,lines:[],ord:all[all.length-1].ord+1,hidden:false});commit();counts(true)}
});
