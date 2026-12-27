/* My competitions: the list, with what can be done to each, and adding. In a dialog, or in the page while there is none (first). skip: log first, pick later. pm: the competition whose menu is open, and its step */
const cp=$('cp');let skip=false,pm=null,wed=false,ch='';
function paintC(cs=comps()){
  if(cs.length)skip=false;const first=!cs.length&&!skip,to=$(first?'hslot':'cslot');
  document.body.classList.toggle('first',first);$('hello').hidden=!first;$('cbn').textContent=L.items[L.cur]?.name||tr('pick');
  $('cbd').hidden=!L.items[L.cur]?.done;
  if($('cbox').parentElement!==to){if(first&&cp.open)cp.close();to.append($('cbox'))}
  if(pm&&!L.items[pm.id])pm=null;
  const b=(a,t,c)=>`<button type="button" data-ca="${a}"${c?` class="${c}"`:''}>${tr(t)}</button>`;
  /* what is under a competition whose menu is open */
  const step=(id,c)=>{
    const ask=(q,x)=>`<div class="cm" role="alertdialog" aria-labelledby="cask"><p id="cask">${esc(q)}</p>${x}</div>`;
    if(pm.m==='ren')return`<form class="cm"><input aria-label="${tr('cn1')}" autocomplete="off" value="${esc(c.name)}"><button>${tr('ok')}</button>${b('no','cancel')}</form>`;
    if(pm.m==='del'){
      const n=every(id).length,m=tallies(id).reduce((a,v)=>a+v.n,0);
      return ask(tr('dq',c.name)+' '+[n&&tr('dq1',n),m&&tr('dq2',m)].filter(Boolean).join(', '),b('no','cancel')+b('del2','cdel','dng'))
    }
    if(pm.m==='end'){
      const u=unsaved(id),ph=picN(id),left=[[todos(id).length,'en1'],[noAct(id).length,'en2'],[incs(id).filter(i=>i.open).length,'en3'],[unsent(id).length,'en5'],[u,'en4']];
      return ask(tr('eq',c.name),`<div class="ean">${left.filter(x=>x[0]).map(x=>`<div><b>${x[0]}</b><span>${tr(x[1])}</span></div>`).join('')}</div>`
        +(ph?`<label class="chk"><input type="checkbox"><span>${tr('eq2',ph)}</span></label>`:'')
        +(u?b('bk','ebk','pri')+b('end2','ecl'):b('end2','cend','pri'))+b('no','cancel'))
    }
    return`<div class="cm">${b('ren','cren')}${b('end',c.done?'cre':'cend')}${b('del','cdel','del')}</div>`
  };
  const row=([id,c])=>`<div class="cr" data-c="${esc(id)}"><div class="crr">`
    +`<button type="button" class="cn" data-ca="go"${id===L.cur?' aria-current="true"':''}>${esc(c.name)}<span class="hint">${tr('dq1',incs(id).length)}</span></button>`
    +`<button type="button" class="cd" data-ca="menu" aria-expanded="${pm?.id===id}" aria-label="${esc(tr('cmn',c.name))}">⋯</button></div>`
    +(pm?.id===id?step(id,c):'')+'</div>';
  const shut=cs.filter(([,c])=>c.done),h=cs.filter(([,c])=>!c.done).map(row).join('')+(shut.length?`<h3>${tr('cgr')}</h3>`+shut.map(row).join(''):'');
  if(h!==ch)$('clist').innerHTML=ch=h;
  paintW();
}
const setPm=(id,m,to)=>{
  pm=m?{id,m}:null;paintC();const e=$('clist').querySelector(`[data-c="${id}"]`)?.querySelector(to||'[data-ca=menu]');e?.focus();if(m==='ren')e?.select()
};
$('cb').addEventListener('click',()=>{
  pm=null;wed=false;$('cname').value='';$('wme').value=L.opt.me||'';paintC();
  /* under its button. Phones: the whole screen, by the style sheet */
  const at=$('cb').getBoundingClientRect(),m=MQ.matches;cp.style.left=m?'':at.left+'px';cp.style.top=m?'':at.bottom+6+'px';
  cp.showModal();cp.scrollTop=0;
  if(L.opt.me&&W?.msg!=='wload'&&(!W||W.msg||Date.now()-wAt>6e5))getW()});
$('cx').addEventListener('click',()=>cp.close());
cp.addEventListener('click',e=>{if(e.target===cp)cp.close()});
cp.addEventListener('close',()=>{if(cp.open)return;pm=null;paintC();document.body.append($('toast'))});
$('skp').addEventListener('click',()=>{skip=true;render();goTab('f');$('cb').focus()});
$('hrs').addEventListener('click',()=>$('bkf').click());
/* after another competition was opened or added */
const opened=()=>{
  if(d.id&&L.items[d.id]?.comp!==L.cur){d=blank();fill()}flt='all';commit();cp.close();counts(true);if(NQ.matches)scrollTo(0,0);
  $('cb').focus({preventScroll:true})
};
const wipe=()=>!!$('clist').querySelector('input[type=checkbox]')?.checked;
$('clist').addEventListener('click',e=>{
  const b=e.target.closest('button'),a=b?.dataset.ca,id=b?.closest('[data-c]').dataset.c,c=L.items[id];if(!a||!c)return;
  if(a==='go'){if(L.cur!==id)L.cur=id;return opened()}
  if(a==='menu')return pm?.id===id?setPm(id):setPm(id,'menu','[data-ca=ren]');
  if(a==='no')return setPm(id);
  if(a==='ren')return setPm(id,'ren','input');
  if(a==='bk')return void backup().then(ok=>{if(ok&&pm?.id===id&&pm.m==='end')setEnd(id,true,wipe())});
  if(a==='end')return c.done?setEnd(id,false):setPm(id,'end','[data-ca=no]');
  if(a==='end2')return setEnd(id,true,wipe());
  /* a competition with something in it is deleted only after a second press */
  if(a==='del'&&(every(id).length||tallies(id).length))return setPm(id,'del','[data-ca=no]');
  if(a==='del'||a==='del2'){
    const n=every(id).length;cp.close();
    remove([id,...Object.keys(L.items).filter(i=>['inc','tally'].includes(L.items[i].kind)&&L.items[i].comp===id)],tr('t8',n))
  }
});
$('clist').addEventListener('submit',e=>{
  e.preventDefault();const id=e.target.closest('[data-c]').dataset.c,i=e.target.querySelector('input'),n=i.value.trim();if(!n)return i.focus();
  put(id,{...L.items[id],name:n});pm=null;commit();setPm(id)});
$('clist').addEventListener('keydown',e=>{if(e.key==='Escape'&&pm){e.preventDefault();e.stopPropagation();setPm(pm.id)}});
/* Adds a competition. What was logged before one was picked is in one with no name: that one becomes it */
const addComp=(n,c)=>{const o=comps().find(([,v])=>!v.wca&&T.t2.includes(v.name));
  if(!o){newComp(n,c);opened();return toast(tr('wadd',n))}
  put(o[0],{...o[1],name:n,...(c&&{wca:c.id,evs:c.evs})});L.cur=o[0];opened();toast(tr('watt',n),()=>{if(L.items[o[0]]){put(o[0],o[1]);commit()}})};
$('cform').addEventListener('submit',e=>{e.preventDefault();const n=$('cname').value.trim();if(!n)return $('cname').focus();$('cname').value='';addComp(n)});
