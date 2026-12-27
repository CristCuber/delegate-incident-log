/* Thai text of the report, to be translated in another app. Names go out as [P1], [P2]… and come back as they were; a Thai name of a person in the incident comes back as the name in the log */
let trG=[],trC='';
const reEsc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function maskOf(i){
  const own=ppl(i),all=P[wcaOf()]?.p||[],m=new Map(),add=(t,back)=>{t=t.trim();if(t.length>2&&!m.has(t.toLowerCase()))m.set(t.toLowerCase(),[t,back||''])};
  const local=x=>/\(([^()]*)\)\s*$/.exec(x[0])?.[1]||'',parts=(t,back)=>t.split(/\s+/).forEach(w=>(thai(w)?w.length>3:w.length>2)&&add(w,back));
  for(const o of own){
    const n=o.name.trim(),x=all.find(x=>o.wid.trim()?x[1]===o.wid.trim():n&&nk(x[0])===nk(n)),l=x?local(x):'';if(n)add(n);if(l)add(l,n);parts(n);parts(l,n)
  }
  for(const j of incs())for(const o of ppl(j))if(o.name.trim())add(o.name);
  for(const x of all){add(ROMAN(x[0]));const l=local(x);if(l)add(l,ROMAN(x[0]))}
  const L2=[...m.values()].sort((a,b)=>b[0].length-a[0].length),
      re=new RegExp(['\\b\\d{4}[A-Z]{4}\\d{2}\\b',...L2.map(([t])=>thai(t)?reEsc(t):'(?<![\\p{L}\\p{M}])'+reEsc(t)+'(?![\\p{L}\\p{M}])')].join('|'),'giu');
  return re2=>t=>t.replace(re,w=>{const back=m.get(w.toLowerCase())?.[1]||w;let n=re2.indexOf(back);if(n<0)n=re2.push(back)-1;return`[P${n+1}]`});
}
function trMake(){
  trC=L.cur;trG=[];const names=[];
  for(const i of[...B.fb,...B.nt,...B.cm]){
    let f;for(const k of['what','act','ask'])if(thai(i[k])){f??=maskOf(i)(names);trG.push({id:i.id,k,was:i[k],out:f(i[k].trim())})}
  }
  trG.names=names;$('trt').value='';
  $('trs').value=trG.length?'Translate into English. Keep every [number] and [P] mark.\n\n'+trG.map((g,n)=>`[${n+1}] ${g.out}`).join('\n\n'):'';
}
const trShow=v=>{$('trp').hidden=!v;$('trb').setAttribute('aria-expanded',v);$('trm').hidden=true;if(v)trMake()};
$('trb').addEventListener('click',()=>trShow($('trp').hidden));
$('trc').addEventListener('click',()=>copy($('trs').value));
$('tra').addEventListener('click',()=>{
  const got={},was=[],marks=t=>[...new Set([...t.matchAll(/\[\s*P\s*(\d+)\s*\]/gi)].map(x=>+x[1]))].sort().join();
  const a=$('trt').value.replace(/[【［]/g,'[').replace(/[】］]/g,']').split(/^\s*\[\s*(\d+)\s*\]/m);if(!$('trt').value.trim())return $('trt').focus();
  for(let n=1;n<a.length;n+=2)got[a[n]]=a[n]in got?'':a[n+1].trim();
  let done=0;
  trG.forEach((g,n)=>{const t=got[n+1],v=L.items[g.id];if(!t||thai(t)||marks(t)!==marks(g.out)||v?.[g.k]!==g.was)return;
    const x=t.replace(/\[\s*P\s*(\d+)\s*\]/gi,(_,q)=>trG.names[q-1]);if(!was.some(([i])=>i===g.id))was.push([g.id,v]);
    put(g.id,{...v,[g.k]:x});if(d.id===g.id&&d[g.k]===g.was)d[g.k]=x;done++});
  const left=trG.length-done;
  if(done){
    if(d.id)fill();commit();
    toast(tr('tr3',done),()=>{
      was.forEach(([i,v])=>{if(!L.items[i])return;put(i,v);if(d.id===i)for(const k of['what','act','ask'])d[k]=v[k]});if(d.id)fill();commit();trMake()
    });
    if(left)trMake();else trShow(false)
  }
  if(left){$('trm').textContent=tr('tr4',left);$('trm').hidden=false}
});

