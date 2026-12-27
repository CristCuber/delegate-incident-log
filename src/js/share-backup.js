for(const[k,i]of[['name','oname'],['link','olink'],['time','otime']])$(i).addEventListener('change',e=>{L.opt[k]=e.target.checked;keep();render()});
/* left: the report was copied, so say how much in it still needs a look */
async function copy(t,left){
  const ok1=()=>{const n=left?Ws.length:0;if(!n)return toast(tr('t9'));
    toast(tr('t9w',n),()=>{if(NQ.matches&&tab!=='r')goTab('r');rv='l';wo=true;paintV();paintWs();$('warns').scrollIntoView();$('warns').querySelector('button')?.focus({preventScroll:true})},false,'look')};
  try{await navigator.clipboard.writeText(t);return ok1()}catch{}
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();
  if(ok)return ok1();
  setV('t');$('out').textContent=t;const r=document.createRange();r.selectNodeContents($('out'));getSelection().removeAllRanges();
  getSelection().addRange(r);$('out').focus();toast(tr('t10'));
}
$('copy').addEventListener('click',()=>copy(B.text,true));
$('flds').addEventListener('click',e=>{
  const k=e.target.closest('button')?.dataset.copy;if(k)copy(k==='mail'?B.mail():B[k]);if(e.target.closest('[data-share]'))shareText(B.mail());
  const m=e.target.closest('[data-sent]');if(!m)return;const v=!!m.dataset.sent,was=(v?B.un:B.pv).map(i=>[i.id,L.items[i.id]]);
  for(const[i,{sent,...o}]of was)put(i,v?{...o,sent:true}:o);commit();$('flds').querySelector('[data-sent]')?.focus({preventScroll:true});
  toast(tr(v?'f7':'f8',was.length),()=>{for(const[i,o]of was)if(L.items[i])put(i,o);commit()})});
/* share: the phone's own sheet. Closing it is not an error; when it cannot open, the text is copied instead */
const shareText=t=>navigator.share({text:t}).catch(e=>{if(e?.name!=='AbortError')copy(t)});
$('shr').hidden=!canShare;$('shr').addEventListener('click',()=>shareText(B.text));
const down=(blob,name)=>{
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),6e4)
};
const canFile=f=>{try{return canShare&&!!navigator.canShare?.({files:[f]})}catch{return false}};
$('pvs').addEventListener('click',()=>{const n=`incident-${toInput(new Date()).replace('T','-').replace(':','')}.jpg`,f=new File([pshow],n,{type:'image/jpeg'});
  if(canFile(f))navigator.share({files:[f]}).catch(e=>{if(e?.name!=='AbortError')down(f,n)});else down(f,n)});
/* One competition for another Delegate. A .txt name, since Chrome does not share .json files. Making the file can take longer than a press allows: then it is kept for the next press */
$('shc').addEventListener('click',async()=>{
  if(!L.items[L.cur])return toast(tr('bke'));
  const items=Object.fromEntries(Object.entries(L.items).filter(([id,v])=>id===L.cur||v.kind==='topic'||v.comp===L.cur&&!v.todo
      &&!['wic','skip'].includes(v.dest)).map(([id,v])=>[id,id===L.cur?{...v,done:undefined}:v]));
  const base=APP+'-'+(str(L.items[L.cur].wca)||toInput(new Date()).slice(0,10));let f=shFile,gone=0;
  if(!f){
    const cur=L.cur,k=await packPics(items);gone=k.gone;
    f=new File([JSON.stringify({app:APP,v:1,at:new Date().toISOString(),cur,items,photos:k.photos})],base+'.txt',{type:'text/plain'})
  }
  if(gone)toast(tr('phb',gone));
  if(!canFile(f)){down(f,base+'.json');return gone||toast(tr('bkd'))}
  shFile=null;
  try{await navigator.share({files:[f]})}catch(e){
    if(e?.name==='AbortError')return;
    if(e?.name==='NotAllowedError'&&!navigator.userActivation?.isActive){shFile=f;return toast(tr('sh2'))}down(f,base+'.json');
    toast(tr('bkd'))
  }
});
/* backup: every saved record in one JSON file */
const APP='wca-incident-log';
const bkText=()=>L.bk?tr('bkl',new Date(L.bk).toLocaleString(lang==='th'?'th-TH':'en-GB',{dateStyle:'medium',timeStyle:'short'})):tr('bkn'),
    lastBk=()=>{$('bkl').textContent=bkText();paintBk()};
/* true when a file was made */
async function backup(){
  if(!Object.keys(L.items).length)return void toast(tr('bke'));
  const{photos,gone}=await packPics(L.items);
  const t=new Date(),data=JSON.stringify({app:APP,v:1,at:t.toISOString(),cur:L.cur,items:L.items,photos}),
      filename=`${APP}-${toInput(t).replace('T','-').replace(':','')}.json`;
  try{down(new Blob([data],{type:'application/json'}),filename)}catch{toast(tr('bkx'));return false}
  L.bk=t.toISOString();keep();lastBk();toast(gone?tr('phb',gone):tr('bkd'));return true;
}
for(const i of['bks','bkq'])$(i).addEventListener('click',backup);
/* A file can come from anywhere: take only known fields, each in its own type */
const str=(v,n=2e4)=>typeof v==='string'?v.slice(0,n):'',num=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,ID=/^[a-z0-9][\w-]{0,99}$/i,
    isId=v=>typeof v==='string'&&ID.test(v),list=v=>Array.isArray(v)?v.slice(0,500):[];
const iso=v=>{const t=new Date(typeof v==='string'?v:NaN);return isNaN(t)?new Date().toISOString():t.toISOString()};
const clean={
  comp:v=>({name:str(v.name,300)||tr('t2'),at:iso(v.at),...(v.done===true&&{done:true}),...(/^\w{1,100}$/.test(str(v.wca))&&{wca:v.wca,evs:evIds(v.evs)})}),
  inc:v=>({
    ...Object.fromEntries(['ev','rd','att','name','wid','grp','what','act','dest','ask','topic'].map(k=>[k,str(v[k])])),
    dest:Object.hasOwn(DN,v.dest)?v.dest:'note',regs:list(v.regs).filter(x=>typeof x==='string').map(x=>x.slice(0,40)),
    wrc:!!v.wrc,wic:!!v.wic,open:!!v.open,...(v.todo===true&&{todo:true}),...(v.sent===true&&v.dest==='wic'&&{sent:true}),
    pics:list(v.pics).filter(isId).slice(0,PMAX),
    more:list(v.more).map(m=>({name:str(m?.name,300),wid:str(m?.wid,20),att:str(m?.att,20)})),comp:v.comp,at:iso(v.at)}),
  tally:v=>num(v.n)&&str(v.text)&&isId(v.topic)?{comp:v.comp,topic:v.topic,text:str(v.text,500),n:num(v.n)}:null,
  topic:(v,id)=>isId(v.key)&&id==='topic-'+v.key?{
    v:num(v.v),key:v.key,name:str(v.name,200)||v.key,code:str(v.code,5)||'C',
    lines:list(v.lines).filter(x=>typeof x==='string'&&x).map(x=>x.slice(0,500)),
    ord:Number.isFinite(v.ord)?v.ord:99,hidden:!!v.hidden}:null,
  widget:v=>({
    comp:v.comp,seq:num(v.seq),
    counts:Object.fromEntries(Object.entries(v.counts||{}).filter(([k,n])=>k.includes('|')&&num(n)).map(([k,n])=>[k,num(n)])),
    clr:Object.fromEntries(Object.entries(v.clr||{}).filter(([k,n])=>isId(k)&&num(n)).map(([k,n])=>[k,num(n)]))})};
async function restore(text){
  let f;try{f=JSON.parse(text)}catch{}
  if(f?.app!==APP||!f.items||typeof f.items!=='object')return toast(tr('bkb'));
  const inn={},was=[],cur=L.cur,now=Date.now();
  for(const[id,v]of Object.entries(f.items))if(isId(id)&&v&&typeof v==='object'&&Object.hasOwn(clean,v.kind)){
    const c=clean[v.kind](v,id);if(c)inn[id]={kind:v.kind,...c,upd:Math.min(num(v.upd),now)}
  }
  /* The same competition has another id on another Delegate's device: its records go to the one that is here. Records keep their own ids, so the same file adds nothing the second time */
  const to={},same=(a,b)=>a.wca&&b.wca?a.wca===b.wca:a.name.trim().toLowerCase()===b.name.trim().toLowerCase()&&!T.t2.includes(a.name.trim());
  for(const[id,v]of Object.entries(inn))if(v.kind==='comp'&&!L.items[id]){const h=comps().find(([,o])=>same(o,v));if(!h)continue;
    to[id]=h[0];if(!h[1].wca&&v.wca){was.push(h);put(h[0],{...h[1],wca:v.wca,evs:v.evs})}}
  for(const[id,v]of Object.entries(inn)){
    if(to[id])continue;
    if('comp'in v&&!(isId(v.comp)&&(inn[v.comp]||L.items[v.comp])?.kind==='comp'))continue;
    if(to[v.comp])v.comp=to[v.comp];
    const o=L.items[id];if(o&&(o.kind!==v.kind||(o.upd||0)>=v.upd))continue;
    was.push([id,o]);put(id,v);L.items[id].upd=v.upd;
  }
  if(!was.length){const n=await unpackPics(f.photos);if(n)render();return toast(n?tr('bk2',n):tr('bk0'))}
  if(!L.items[L.cur]&&L.items[f.cur]?.kind==='comp')L.cur=f.cur;
  commit();counts(true);if(await unpackPics(f.photos))render();const into=[...new Set(Object.values(to))].map(i=>L.items[i].name).join(', ');
  toast(tr('bk1',was.length)+(into?' · '+tr('bkm',into):''),()=>{
    was.forEach(([id,o])=>{put(id,o||null);if(o)L.items[id].upd=o.upd});L.cur=cur;commit();counts(true)
  });
}
$('bkr').addEventListener('click',()=>$('bkf').click());
$('bkf').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;let t='';try{t=await f.text()}catch{}e.target.value='';restore(t)});
