/* the page Count. ed: its list is being edited */
let ed=false;
/* qt: the subheading that is open. ownT: what is typed in the box for a line of one's own, by subheading */
let qt='';const ownT={};
/* the subheadings as stickers, with their sums */
function paintJump(ts,ty){
  const e=$('jump'),x=e.scrollLeft;
  e.innerHTML=ts.map(t=>{
    const n=ty.filter(v=>v.topic===t.key).reduce((a,v)=>a+v.n,0),k=esc(t.key);
    return`<button type="button" data-j="${k}" data-s="${k}" data-fk="j${k}" aria-pressed="${t.key===qt}" aria-label="${esc(t.name)}: ${n}"><b>${n}</b><span>${esc(t.code)}</span></button>`
  }).join('');
  swipeTo(e,x,e.querySelector('[aria-pressed=true]'));
}
/* the open subheading with its lines. mine: its counts */
function topicBox(t,mine){
  const k=esc(t.key),own=tr(ed?'ln':'own');
  const head=ed
    ?`<div class="te"><input data-tn="${k}" aria-label="${tr('tn')}" value="${esc(t.name)}">`
      +`<input data-tc="${k}" aria-label="${tr('tc')}" maxlength="5" value="${esc(t.code)}"></div>`
    :`<h3>${esc(t.name)}</h3>`;
  const row=x=>{
    const n=mine.find(v=>v.text===x)?.n||0,at=`data-k2="${k}" data-x="${esc(x)}"`,fk=esc(tid(t.key,x));
    return`<div class="tl">`+(ed
      ?`<button type="button" data-do="rml" ${at} aria-label="${tr('rm',esc(x))}">×</button><span>${esc(x)}</span>`
      :`<button type="button" data-do="dec" data-fk="d${fk}" ${at} aria-label="${tr('less',esc(x))}"${n?'':' disabled'}>−</button>`
        +`<button type="button" class="inc${n?' on':''}" data-do="inc" data-fk="i${fk}" ${at}><span>${esc(x)}</span><b>${n}</b></button>`)+'</div>'
  };
  return`<div data-s="${k}">`+head+[...new Set([...t.lines,...mine.map(v=>v.text)])].map(row).join('')
    +`<form class="ta" data-addl="${k}"><input data-own="${k}" aria-label="${esc(t.name)}: ${own}" placeholder="${own}" autocomplete="off" value="${esc(ownT[t.key]||'')}">`
    +`<button>${tr('addl')}</button></form>`
    +(ed?`<button type="button" data-do="rmt" data-k2="${k}" style="margin-top:8px">${tr('rmt')}</button>`:'')+'</div>'
}
/* the tabs too. While a line is being typed here the list is left alone, unless force */
function counts(force){
  paintTabs();const ty=tallies(),e=$('tops'),a=document.activeElement,of=t=>ty.filter(v=>v.topic===t.key);
  /* a removed subheading stays while it has counts */
  const ts=topics().filter(t=>!t.hidden||of(t).length),t=ts.find(t=>t.key===qt)||ts[0];qt=t?.key||'';
  const fk=$('count').contains(a)&&a.dataset.fk,fo=a?.dataset?.own;
  $('qe').textContent=tr(ed?'qd':'qe');$('qc').hidden=ed;$('qc').disabled=!ty.length;paintJump(ts,ty);
  $('qx').hidden=ed||!t||!of(t).length;if(t){$('qx').textContent=tr('ct',t.code);$('qx').setAttribute('aria-label',tr('ctl',t.name))}
  if(force||a?.tagName!=='INPUT'||!e.contains(a)){
    e.innerHTML=(t?topicBox(t,of(t)):'')
      +(ed?`<form class="ta nt" data-addt><input aria-label="${tr('tnew')}" placeholder="${tr('tnew')}">`
        +`<input aria-label="${tr('tc')}" placeholder="${tr('tc')}" maxlength="5"><button>${tr('addl')}</button></form>`:'');
    if(fo!==undefined&&fo===qt)e.querySelector('[data-own]')?.focus();
  }
  if(fk)$('count').querySelector(`[data-fk="${fk}"]`)?.focus();
}
$('qe').addEventListener('click',()=>{ed=!ed;counts(true)});
/* Undo adds the old counts back, so taps made in between stay */
const clearN=(vs,m)=>{const o=vs.flatMap(v=>recsOf(v.topic,v.text));if(!o.length)return;o.forEach(([i])=>put(i,null));commit();counts(true);
  toast(m,()=>{o.forEach(([i,v])=>put(i,{...v,n:v.n+(L.items[i]?.n||0)}));commit();counts(true)})};
$('qc').addEventListener('click',()=>clearN(tallies(),tr('cad')));
$('qx').addEventListener('click',()=>{const t=topics().find(t=>t.key===qt);if(t)clearN(tallies().filter(v=>v.topic===qt),tr('ctd',t.name))});
/* adds to this browser's own count of a line. What it is short of when taking away comes off the other records */
const addN=(k,x,by)=>{
  const id=tid(k,x);let n=(L.items[id]?.n||0)+by;if(n>0)return put(id,{kind:'tally',comp:L.cur,topic:k,text:x,n});if(L.items[id])put(id,null);
  for(const[i,v]of recsOf(k,x)){if(!n)break;const m=Math.min(-n,v.n);put(i,v.n>m?{...v,n:v.n-m}:null);n+=m}};
$('tops').addEventListener('click',e=>{
  const b=e.target.closest('button'),s=b?.dataset;if(!s?.do)return;const t=topics().find(t=>t.key===s.k2);
  if(s.do==='inc'||s.do==='dec'){needComp();addN(s.k2,s.x,s.do==='inc'?1:-1);commit();return counts(true)}
  if(s.do==='rml'){
    const o=recsOf(s.k2,s.x),ls=t.lines;saveTopic(t,{lines:ls.filter(x=>x!==s.x)});o.forEach(([i])=>put(i,null));commit();counts(true);
    toast(tr('rmd'),()=>{saveTopic(t,{lines:ls});o.forEach(([i,v])=>put(i,v));commit();counts(true)})
  }
  if(s.do==='rmt'){
    if(tallies().some(v=>v.topic===s.k2)||incs().some(i=>i.topic===s.k2))return toast(tr('used'));saveTopic(t,{hidden:true});commit();
    counts(true);toast(tr('rmd'),()=>{saveTopic(t,{hidden:false});qt=t.key;commit();counts(true)})
  }
});
$('jump').addEventListener('click',e=>{
  const k=e.target.closest('button')?.dataset.j;if(!k)return;const same=k===qt;qt=k;counts(true);if(NQ.matches&&!same)scrollTo(0,0)
});
$('tops').addEventListener('input',e=>{const k=e.target.dataset.own;if(k)ownT[k]=e.target.value});
const taken=(c,k)=>['a','c'].includes(c.toLowerCase())||topics().some(t=>!t.hidden&&t.key!==k&&t.code.toLowerCase()===c.toLowerCase());
$('tops').addEventListener('change',e=>{const{tn,tc}=e.target.dataset,k=tn||tc;if(!k)return;const v=e.target.value.trim(),t=topics().find(t=>t.key===k);
  if(!v||tc&&taken(v,k)){e.target.value=tn?t.name:t.code;return v&&toast(tr('dup'))}saveTopic(t,tn?{name:v}:{code:v});commit()});
$('tops').addEventListener('submit',e=>{e.preventDefault();const f=e.target,[a,c]=f.querySelectorAll('input'),v=a.value.trim();if(!v)return a.focus();
  if(f.dataset.addl){
    const k=f.dataset.addl,t=topics().find(t=>t.key===k),x=[...t.lines,...tallies().filter(z=>z.topic===k).map(z=>z.text)]
        .find(l=>l.toLowerCase()===v.toLowerCase())||v;
    if(!ed)needComp();if(!t.lines.includes(x))saveTopic(t,{lines:[...t.lines,x]});if(!ed)addN(k,x,1);
    a.value='';delete ownT[k];commit();counts(true);if(!ed)toast(`${x} (${sumOf(k,x)})`)}
  else{
    let code=c.value.trim()||v.split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,3);
    if(taken(code)){if(c.value.trim())return toast(tr('dup'));let n=98;while(taken(code+String.fromCharCode(n)))n++;code+=String.fromCharCode(n)}
    const all=topics(),key=uidgen();saveTopic({key,name:v,code,lines:[],ord:all[all.length-1].ord+1,hidden:false});qt=key;commit();counts(true)}
});
