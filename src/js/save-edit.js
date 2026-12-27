/* soft: a message that goes away when the next incident is begun, and its Undo with it */
let soft=false;
const hush=()=>{if(soft){soft=false;$('toast').hidden=true;undo=null}};
/* lb: the text of the button, when it is not Undo */
function toast(m,u,sf,lb){
  (cp.open?cp:document.body).append($('toast'));clearTimeout(tt);undo=u||null;soft=!!sf;$('toast').firstElementChild.textContent=m;
  $('toast').lastElementChild.hidden=!u;$('toast').lastElementChild.textContent=tr(lb||'undo');$('toast').dataset.b=lb||'';
  $('toast').hidden=false;tt=setTimeout(()=>$('toast').hidden=true,u?9000:3000)
}
/* a tap on the message puts it away: on phones it lies over the "Goes in" line */
$('toast').addEventListener('click',e=>{if(!e.target.closest('button'))$('toast').hidden=true});
$('toast').lastElementChild.addEventListener('click',()=>{const u=undo;$('toast').hidden=true;u?.()});
const needComp=()=>{if(!L.items[L.cur])newComp(tr('t2'))};
const newComp=(n,c)=>{const id=uidgen();put(id,{kind:'comp',name:n,at:new Date().toISOString(),...(c&&{wca:c.id,evs:c.evs})});L.cur=id};
$('save').addEventListener('click',()=>{
  if(waitPic())return;
  er=lacks();paintErr();if(er==='what'||er==='top')return $('what').focus();
  if(er){$('evs').scrollIntoView({block:'center'});return $('evs').querySelector('button:not(:disabled)').focus()}
  store();
});
/* puts the form into the log. later: as one to finish, out of the report until then */
function store(later){
  needComp();
  const prev=d,cur=L.cur,old=L.items[d.id],{id,when,todo,sent,...v}=d,ed=!!old&&!old.todo,nid=old?id:uidgen();
  const at=old&&(!when||toInput(old.at)===when)?old.at:(when?new Date(when):new Date()).toISOString();
  put(nid,{...v,regs:[...d.regs],more:d.more.filter(m=>m.name.trim()||m.wid.trim()),kind:'inc',comp:old?old.comp:L.cur,at,...(later&&{todo:true})});
  /* sent stays only while the text that was sent is the same */
  const now=L.items[nid];if(old?.sent&&!later&&now.dest==='wic'&&entry('',{...blank(),...old},true)===entry('',{...blank(),...now},true))now.sent=true;
  /* keep event and round: the next incident is usually in the same round */
  d={...blank(),ev:old?'':d.ev,rd:old?'':d.rd};if(ed&&NQ.matches)tab='r';fill();commit();counts(true);
  const no=B.no[nid],name=v.dest==='common'&&topics().find(t=>t.key===v.topic)?.name||lx(DN[v.dest]||'');
  toast(later?tr('t12'):ed?tr('t3'):v.dest==='wic'?tr('t13p'):tr('t13',name+(no?': '+no:'')),()=>{
    put(nid,old||null);d=prev;L.cur=cur;tab='f';fill();commit();counts(true);if(ed&&NQ.matches)$('log').scrollIntoView()
  },true);
  if(ed)back(nid);else if(NQ.matches)$('log').scrollIntoView();
}
const clearForm=()=>{
  if(waitPic())return;const o=d;d=blank();fill();keep();render();
  toast(tr(o.id?'t5x':'t5'),()=>{d=o;if(o.id){tab='f';counts(true)}fill();keep();render();if(o.id&&NQ.matches)$('log').scrollIntoView()})
};
$('clear').addEventListener('click',clearForm);
$('later').addEventListener('click',()=>{
  if(d.id&&!d.todo){const id=d.id;clearForm();return d.id||back(id)}
  if(begun()||d.id)return waitPic()||store(true);
  jAt=new Date();$('jt').value=L.jot||'';
  $('jw').textContent=[place(d),jAt.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})].filter(Boolean).join(' · ');
  $('jot').showModal();$('jt').focus();
});
/* A quick note: only words. Its time is when it was opened. What is typed is kept, in case the phone drops the page */
let jAt;
$('jt').addEventListener('input',()=>{L.jot=$('jt').value;keep()});
$('jx').addEventListener('click',()=>{delete L.jot;keep();$('jot').close()});
$('js').addEventListener('click',()=>{
  const t=$('jt').value.trim();if(!t)return $('jt').focus();
  needComp();delete L.jot;const id=uidgen(),{id:_,when,...v}=blank();
  put(id,{...v,ev:d.ev,rd:d.rd,what:t,kind:'inc',comp:L.cur,at:jAt.toISOString(),todo:true});$('jot').close();commit();
  toast(tr('t12'),()=>{put(id,null);commit()});
});
const remove=(ids,m)=>{
  const o=ids.map(i=>[i,L.items[i]]),c=L.cur;if(ids.includes(d.id)){d=blank();fill()}ids.forEach(i=>put(i,null));commit();
  toast(m,()=>{o.forEach(([i,v])=>put(i,v));L.cur=c;commit()})
};
$('list').addEventListener('click',e=>{
  const s=e.target.closest('button')?.dataset;if(!s)return;
  if(s.f){flt=s.f;render()}
  if('nf'in s){per=null;render()}
  if(s.see){seen.has(s.see)?seen.delete(s.see):seen.add(s.see);render();$('items').querySelector(`[data-see="${s.see}"]`)?.focus()}
  if(s.his)narrow(incs().find(i=>i.id===s.his));
  if(s.edit)return editInc(s.edit);
  if(s.del)remove([s.del],tr('t6'));
  if(s.done){put(s.done,{...L.items[s.done],open:false});if(d.id===s.done){d.open=false;paint()}commit()}
});
function editInc(id){
  if(waitPic()||!L.items[id])return;const{kind,comp,at,upd,...v}=L.items[id],keepIt=!d.id&&begun(),prev=d;from='';pos[pgk()]=scrollY;
  d={...blank(),...JSON.parse(JSON.stringify(v)),id,when:toInput(at)};tab='f';tdo=false;fill();keep();render();counts(true);$('log').scrollIntoView();
  if(keepIt)toast(tr('t7'),()=>{d=prev;fill();keep();render()});
}
$('warns').addEventListener('click',e=>{const s=e.target.closest('button')?.dataset;if(!s)return;
  if(e.target.closest('#wtg')){wo=!wo;return paintWs()}
  if(s.w==='w7'){tdo=true;goTab('f');paintTd();return $('todo').scrollIntoView()}
  if(s.w==='w8'){setV('t');return $('mailf').scrollIntoView({block:'center'})}
  if(s.w==='w5'){setV('t');trShow(true);return $('trb').scrollIntoView()}
  editInc(s.i1);from='w';if(s.w==='w6'&&d.id===s.i1)$('acts').scrollIntoView({block:'center'})});
$('q').addEventListener('input',render);
$('seg').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(v)setV(v)});
$('cnc').addEventListener('click',()=>{setV('t');$('oname').focus({preventScroll:true})});
