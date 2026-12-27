/* A Delegate's announced competitions, from the public WCA API: no sign-in */
const WAPI='https://www.worldcubeassociation.org/api/v0/competitions?include_cancelled=false&';
let W=null,wn=0,wh='',wAt=0;
const wday=c=>{
  const f=new Intl.DateTimeFormat(lang==='th'?'th-TH':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),a=new Date(c.from),b=new Date(c.to);
  return c.from===c.to?f.format(a):f.formatRange(a,b)
};
/* the same competition may have been typed in by hand before */
const wfind=c=>{
  const n=c.name.trim().toLowerCase(),cs=comps();return(cs.find(([,v])=>v.wca===c.id)||cs.find(([,v])=>!v.wca&&v.name.trim().toLowerCase()===n))?.[0]
};
const evIds=v=>list(v).filter(x=>typeof x==='string'&&/^\w{1,20}$/.test(x));
/* ties a saved competition to its WCA one and takes its present events; says if anything changed */
const wtie=(id,c)=>{
  const v=L.items[id];if(v.wca===c.id&&(!c.evs.length||String(v.evs)===String(c.evs)))return false;
  put(id,{...v,wca:c.id,evs:c.evs.length?c.evs:v.evs||[]});return true
};
function paintW(){
  const row=c=>`<button type="button" data-c="${esc(c.id)}"><b>${esc(c.name)}</b><span class="hint">${esc(wday(c))}${wfind(c)?' · '+tr('whas'):''}</span></button>`;
  const part=(k,a,n)=>a.length?`<h4>${esc(tr(k,n))}</h4>`+a.map(row).join(''):'';
  const h=!W?'':W.msg?`<p role="status">${esc(tr(W.msg,W.me))}</p>`:part('wfut',W.fut)
      +(W.past.length?`<details${W.fut.length?'':' open'}><summary>${esc(tr(W.more?'wpastn':'wpast',W.past.length))}</summary>${W.past.map(row).join('')}</details>`:'');
  /* a saved WCA ID is not asked for again */
  const has=!!L.opt.me&&!wed&&!!W&&!['wbad','wno'].includes(W.msg);$('wform').hidden=has;$('wme2').hidden=!has;
  if(has)$('wme2').firstElementChild.textContent=tr('wyou',L.opt.me);
  $('wres').hidden=!h;if(h!==wh)$('wres').innerHTML=wh=h;
}
async function getW(){
  const me=$('wme').value.trim().toUpperCase(),n=++wn,show=w=>{if(n===wn){W=w;paintW()}};
  $('wme').value=me;
  if(!/^\d{4}[A-Z]{4}\d{2}$/.test(me)){show({msg:'wbad'});return $('wme').focus()}
  show({msg:'wload'});
  const t=new Date(),day=x=>toInput(x).slice(0,10),today=day(t);t.setDate(t.getDate()-1);
  const get=async q=>{
    const r=await fetch(WAPI+'delegate='+me+'&'+q,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
    if(r.status===422||r.status===404)throw 'wno';if(!r.ok)throw 0;
    const a=(await r.json()).filter(c=>c&&/^\w{1,100}$/.test(c.id)&&typeof c.name==='string'&&[c.start_date,c.end_date].every(x=>/^\d{4}-\d\d-\d\d$/.test(x)))
        .map(c=>({id:c.id,name:c.name.slice(0,300),from:c.start_date,to:c.end_date,evs:evIds(c.event_ids)}));
    return{a,all:+r.headers.get('Total')||0}};
  try{
    const[f,p]=await Promise.all([get('sort=start_date&per_page=100&ongoing_and_future='+today),get('sort=-start_date&per_page=25&end='+day(t))]);
    if(n!==wn)return;
    L.opt.me=me;wed=false;wAt=Date.now();
    const by=Object.fromEntries([...f.a,...p.a].map(c=>[c.id,c]));
    if(comps().filter(([id,v])=>Object.hasOwn(by,v.wca)&&wtie(id,by[v.wca])).length)commit();else keep();
    show(f.a.length||p.a.length?{fut:f.a,past:p.a,more:p.all>p.a.length}:{msg:'wnone',me});
  }catch(e){show({msg:e==='wno'?e:'wnet',me})}
}
/* Competitors of a competition picked from the WCA website, for the name fields. The list can be loaded again, so it stays out of the log and its backup */
const PKEY=KEY+'-people',ROMAN=n=>n.replace(/\s*\([^()]*\)\s*$/,'')||n,flat=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let P={},pcur,pbusy='',perr='',pfld=null;
const pbox=document.createElement('div');pbox.className='ph';
/* roundsOf: the formats of an event's rounds, in order. groupOf: the group of the competitor in the form, in the picked round */
const roundsOf=e=>P[wcaOf()]?.r?.[e]||[];let grpAuto='';
const groupOf=()=>{const c=P[wcaOf()],n=d.rd==='f'?roundsOf(d.ev).length:+d.rd,nm=d.name.trim();if(!c?.g||!d.ev||!n||!d.wid&&!nm)return'';
  const x=c.p?.find(x=>d.wid?x[1]===d.wid:ROMAN(x[0])===nm);return x&&c.g[x[2]]?.[d.ev+'-r'+n]||''};
/* fills in the group, or takes back one that it filled in. A group typed by hand stays */
const autoGrp=()=>{if(d.grp&&d.grp!==grpAuto)return;$('grp').value=d.grp=grpAuto=groupOf()};
const wcaOf=()=>L.items[L.cur]?.wca||'',loadP=()=>{try{P=JSON.parse(localStorage.getItem(PKEY))||{}}catch{}};
function paintP(){
  const c=wcaOf(),l=P[c],bar=$('pst');bar.hidden=!c;
  bar.firstElementChild.textContent=pbusy===c?tr('pl0'):l?.p
      ?(l.p.length?tr('pl1',l.p.length)+(Object.keys(l.g||{}).length?' '+tr('plg'):'')+' · '
      +new Date(l.at).toLocaleString(lang==='th'?'th-TH':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):tr('pl2')):perr===c
      ?tr('plx'):'';
  $('prel').hidden=pbusy===c;
}
const putP=(c,x)=>{loadP();const used=new Set(comps().map(([,v])=>v.wca));used.add(c);
  P=Object.fromEntries(Object.entries({...P,[c]:{...P[c],...x}}).filter(([k])=>used.has(k)));
  try{localStorage.setItem(PKEY,JSON.stringify(P))}catch{}};
/* rounds, then groups. Only the full competition file, over 1 MB for a big one and slow, says who is in which group: it is loaded only when the schedule has groups */
const xbusy=new Set();
async function getX(c,force){
  if(!c||xbusy.has(c)||!force&&Date.now()-(P[c]?.xat||0)<432e5)return;
  xbusy.add(c);
  const get=async(q,ms)=>{
    const r=await fetch('https://www.worldcubeassociation.org/api/v0/competitions/'+c+'/'+q,
        {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(ms)});
    if(!r.ok)throw 0;return r.json()
  };
  const kids=s=>(s?.venues||[]).flatMap(v=>v.rooms||[]).flatMap(r=>r.activities||[]).flatMap(a=>a.childActivities||[]);
  const rounds=async()=>{const e=await get('events',6e4);
    putP(c,{r:Object.fromEntries((Array.isArray(e)?e:[]).filter(x=>/^\w{1,20}$/.test(x?.id)&&x.rounds?.length).map(x=>[x.id,x.rounds.slice(0,9).map(y=>String(y.format).slice(0,2))]))})};
  const groups=async()=>{const g={};
    if(kids(await get('schedule',3e4)).length){
      const w=await get('wcif/public',18e4),at={};
      for(const k of kids(w.schedule)){const m=/^(\w{1,20}-r\d)-g(\d{1,3})$/.exec(k.activityCode);if(m)at[k.id]=[m[1],m[2]]}
      for(const x of w.persons||[])for(const a of x.assignments||[])if(a.assignmentCode==='competitor'&&at[a.activityId]
          &&Number.isInteger(x.registrantId))(g[x.registrantId]??={})[at[a.activityId][0]]=at[a.activityId][1];
    }
    putP(c,{g})};
  const show=()=>{if(c===wcaOf()){paintP();paintEv();if(!d.id)autoGrp();paintEv()}};
  const done=await Promise.allSettled([rounds().then(show),groups().then(show)]);
  xbusy.delete(c);if(done.every(x=>x.status==='fulfilled'))putP(c,{xat:Date.now()});
}
async function getP(force){
  const c=wcaOf();closeP();loadP();getX(c,force);
  if(!c||pbusy===c||!force&&Date.now()-(P[c]?.at||0)<432e5)return paintP();
  pbusy=c;perr='';paintP();
  try{
    const r=await fetch('https://www.worldcubeassociation.org/api/v1/competitions/'+c+'/registrations',
        {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(45000)});
    if(!r.ok)throw 0;
    const j=await r.json();if(!Array.isArray(j))throw 0;
    const p=j.filter(x=>typeof x?.user?.name==='string').slice(0,5000)
        .map(({user:u,registrant_id:n})=>[u.name.slice(0,200),/^\d{4}[A-Z]{4}\d{2}$/.test(u.wca_id)?u.wca_id:'',num(n)]);
    putP(c,{at:Date.now(),p});
  }catch{perr=c;if(force)toast(tr('plx'))}
  if(pbusy===c)pbusy='';paintP();
}
$('prel').addEventListener('click',()=>getP(true));
addEventListener('online',()=>getP());
/* a name in any order, the start of a WCA ID, or the competitor number on the score sheet */
function findP(q){
  q=flat(q.trim());const all=P[wcaOf()]?.p||[],w=q.split(/\s+/);
  if(/^\d{1,3}$/.test(q))return all.filter(x=>x[2]===+q);
  if(q.length<2)return[];
  const sc=x=>{
    const n=flat(x[0]);
    return x[2]&&String(x[2])===q||x[1].toLowerCase().startsWith(q)||n.startsWith(q)?0:w.every(t=>n.split(/[\s(-]+/).some(y=>y.startsWith(t)))
        ?1:w.every(t=>n.includes(t))?2:9
  };
  return all.map(x=>[sc(x),x]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[1][0].localeCompare(b[1][0])).slice(0,8).map(x=>x[1]);
}
function closeP(){pfld=null;pbox.remove()}
function showP(f){
  const h=findP(f.value);if(!h.length)return closeP();
  pfld=f;
  pbox.innerHTML=h.map(x=>`<button type="button" data-pn="${esc(x[0])}" data-pw="${esc(x[1])}">${esc(x[0])}<span class="hint">${esc((x[2]?'#'+x[2]+' · ':'')+(x[1]||tr('pnew')))}</span></button>`)
      .join('');
  f.parentElement.append(pbox);pbox.scrollTop=0;
}
const isNm=e=>e.id==='name'||e.dataset?.m==='name',mateOf=f=>f.id==='name'?[d,$('wid')]:[d.more[f.dataset.n],$('m-wid-'+f.dataset.n)];
/* a WCA ID that came with a picked name goes when that name is changed, so it cannot stay with another person */
$('log').addEventListener('input',e=>{const f=e.target;if(!isNm(f))return;
  const[to,wid]=mateOf(f);if(f.fromList&&to.wid===f.fromList){wid.value=to.wid='';keep()}f.fromList='';if(f.id==='name'){autoGrp();paintEv()}showP(f)});
$('wid').addEventListener('input',()=>{autoGrp();paintEv()});
$('log').addEventListener('keydown',e=>{if(!pfld||!pfld.parentElement.contains(e.target))return;
  if(e.key==='Escape'){pfld.focus();closeP()}else if(e.key==='Enter'&&isNm(e.target)){e.preventDefault();pbox.querySelector('button').click()}});
pbox.addEventListener('mousedown',e=>e.preventDefault());
pbox.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!pfld)return;e.stopPropagation();
  const f=pfld,[to,wid]=mateOf(f);
  f.value=to.name=ROMAN(b.dataset.pn);wid.value=to.wid=f.fromList=b.dataset.pw;if(to===d)autoGrp();f.focus();closeP();changed()});
for(const t of['focusin','pointerdown'])document.addEventListener(t,e=>{if(pfld&&!pfld.parentElement.contains(e.target))closeP()});
$('wform').addEventListener('submit',e=>{e.preventDefault();wed=true;getW()});
$('wch').addEventListener('click',()=>{wed=true;wn++;W=null;$('wme').value=L.opt.me||'';paintW();$('wme').select()});
$('wre').addEventListener('click',()=>{$('wme').value=L.opt.me;getW()});
$('wres').addEventListener('click',e=>{
  const i=e.target.closest('button')?.dataset.c,c=i&&[...W.fut,...W.past].find(x=>x.id===i);if(!c)return;
  const has=wfind(c);wn++;
  if(has){L.cur=has;wtie(has,c);opened();toast(tr('wsw',L.items[has].name))}else addComp(c.name,c)});
