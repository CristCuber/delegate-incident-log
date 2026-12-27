/* Counts that the iPhone widget puts at the end of its link: #count-1-<session>-<number of the last tap>-<topic a-e, line, count>...-z<topic><times it was cleared>...
   The widget sends its whole count each time. The page keeps what it has had from a session and adds only the difference, so opening a link twice adds nothing. A topic cleared in the widget starts anew: what the page already has of it stays. Lines go by their place in TOP: add new ones at the end. */
function fromWidget(to){
  if(/^#(new-incident$|quick-count$|count-)/.test(location.hash)){skip=true;paintC()}
  if(location.hash==='#new-incident'&&!to){tab='f';counts(true);return $('log').scrollIntoView()}
  if(location.hash==='#quick-count'&&!to){tab='q';return counts(true)}
  const m=/^#count-1-([a-z0-9]{1,20})-([a-z0-9]{1,8})((?:-[a-e][0-9a-z][0-9a-z]{1,2})*)((?:-z[a-e][0-9a-z]{1,3})*)$/.exec(location.hash);if(!m)return;
  tab='q';counts(true);
  const id='w-'+m[1],seq=parseInt(m[2],36),rec=L.items[id],old=rec&&L.items[rec.comp]?rec:null,now={},clr={};
  for(const x of m[4].split('-').slice(1))clr[TOP['abcde'.indexOf(x[1])][0]]=parseInt(x.slice(2),36);
  for(const x of m[3].split('-').slice(1)){
    const t=TOP['abcde'.indexOf(x[0])],text=[...t[3],...t[4]][parseInt(x[1],36)],n=parseInt(x.slice(2),36);if(text&&n<1000)now[t[0]+'|'+text]=n
  }
  const all=Object.values(now).reduce((a,n)=>a+n,0),cn=comps(),cs=cn.some(([,c])=>!c.done)?cn.filter(([,c])=>!c.done):cn,bar=$('wbar');bar.hidden=true;
  if(old&&old.seq>=seq){if(L.cur!==old.comp){L.cur=old.comp;keep();render()}return toast(tr('ws'))}
  if(!old&&!all)return;
  if(!old&&!to&&cs.length>1){
    bar.hidden=false;
    bar.innerHTML=`<strong>${esc(tr('wq',all))}</strong><div class="chips">${cs.map(([i,c])=>`<button type="button" data-w="${esc(i)}">${esc(c.name)}</button>`).join('')}</div>`;
    return
  }
  if(old||to)L.cur=old?old.comp:to;else if(cs.length===1)L.cur=cs[0][0];needComp();
  if(d.id&&L.items[d.id]?.comp!==L.cur){d=blank();fill()}
  const had=Object.fromEntries(Object.entries(old?.counts||{}).filter(([k])=>{const t=k.split('|')[0];return(old.clr?.[t]||0)===(clr[t]||0)}));
  for(const k of new Set([...Object.keys(had),...Object.keys(now)])){
    const diff=(now[k]||0)-(had[k]||0),c=k.indexOf('|'),t=k.slice(0,c),x=k.slice(c+1);if(diff)addN(t,x,diff)
  }
  put(id,{kind:'widget',comp:L.cur,seq,counts:now,clr});commit();counts(true);toast(tr('wd',L.items[L.cur].name));
}
$('wbar').addEventListener('click',e=>{const w=e.target.closest('button')?.dataset.w;if(w)fromWidget(w)});
addEventListener('hashchange',()=>fromWidget());
