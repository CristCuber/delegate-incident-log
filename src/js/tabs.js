/* the pages Log, Count and Report, which are tabs in one column */
let tab='f';
/* the report is a page of its own only in one column. With two it is always there, beside the form */
const NQ=matchMedia('(max-width:959px)'),pageNow=()=>tab==='r'&&!NQ.matches?'f':tab;
/* back to where the page was. The tab that is already open goes to its top */
const goTab=t=>{const same=t===tab;pos[pgk()]=scrollY;tab=t;counts(true);if(NQ.matches)scrollTo(0,same?0:pos[pgk()]||0);spy()};
/* one column, after an edit: to the box it was opened from, or to the incident in the list */
const back=id=>{if(!NQ.matches)return;if(tab!=='r'){tab='r';counts(true)}pos.f=0;
  if(from==='w'&&Ws.length){wo=true;paintWs();return rv==='t'?scrollTo(0,0):$('warns').scrollIntoView()}
  rv='l';paintV();paintWs();
  const e=[...$('items').children].find(x=>x.dataset.id===id);if(!e)return $('list').scrollIntoView();e.scrollIntoView({block:'center'});e.classList.add('hit')};
function paintTabs(){
  const pg=pageNow();document.body.dataset.tab=pg;paintV();for(const k of['f','q','r'])$('tab'+k).setAttribute('aria-pressed',pg===k);
  $('log').hidden=pg!=='f';$('count').hidden=pg!=='q';growAll();
}
function sides(){const to=NQ.matches?$('list').parentElement:$('cdsk');if($('cbar').parentElement!==to)to.append($('cbar'));paintWs();counts(true)}
for(const k of['f','q','r'])$('tab'+k).addEventListener('click',()=>goTab(k));NQ.addEventListener('change',sides);
