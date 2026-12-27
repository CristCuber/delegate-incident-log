/* Photos: made smaller, which also drops the place and time stored in the file, then kept in IndexedDB as id (photo) and t/id (thumbnail). An incident has only the ids */
const PMAX=6,canPic=!!window.indexedDB,canShare=!!navigator.share,PU=new Map();let pdb,pwork=0,pshow='';
const idb=()=>pdb??=new Promise((ok,no)=>{
  const q=indexedDB.open(KEY+'-photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)
});
/* iPhones can drop the connection while the page is in the background: open it again once */
async function pdo(mode,f,again){
  try{
    const t=(await idb()).transaction('p',mode),q=f(t.objectStore('p'));
    return await new Promise((ok,no)=>{t.oncomplete=()=>ok(q?.result);t.onabort=t.onerror=()=>no(t.error)})
  }
  catch(e){pdb=null;if(again||e?.name==='QuotaExceededError')throw e;return pdo(mode,f,true)}
}
const getPic=id=>pdo('readonly',o=>o.get(id)),jpg=b=>new Blob([b],{type:'image/jpeg'});
async function shrink(blob,max,q){
  const u=URL.createObjectURL(blob),c=document.createElement('canvas');
  try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',q));if(!b)throw 0;return await b.arrayBuffer()}
  finally{URL.revokeObjectURL(u);c.width=c.height=0}
}
const putPic=async(id,full)=>{const th=await shrink(jpg(full),220,.75);await pdo('readwrite',o=>{o.put(full,id);o.put(th,'t/'+id)})};
const picH=(a,rm)=>a.map((id,n)=>`<span class="pic"><button type="button" data-pic="${esc(id)}" aria-label="${tr('ph')} ${n+1}">`
  +`<img data-th="${esc(id)}" alt=""></button>`
  +(rm?`<button type="button" data-rpic="${esc(id)}" aria-label="${tr('phd',n+1)}">×</button>`:'')+'</span>').join('');
function hydrate(){document.querySelectorAll('img[data-th]:not([src])').forEach(async e=>{const id=e.dataset.th;
  try{if(!PU.has(id)){const b=await getPic('t/'+id);if(!b)throw 0;if(!PU.has(id))PU.set(id,URL.createObjectURL(jpg(b)))}e.src=PU.get(id)}catch{e.alt=tr('phg')}})}
let picsWas;
function paintPics(){
  paintBar();$('pbar').hidden=!canPic;const k=lang+d.pics.join();if(!canPic||k===picsWas)return;picsWas=k;$('pics').innerHTML=picH(d.pics,true);hydrate()
}
const waitPic=()=>pwork>0&&(toast(tr('ph0')),true);
$('padd').addEventListener('click',()=>d.pics.length>=PMAX?toast(tr('phm',PMAX)):$('pfile').click());
$('pfile').addEventListener('change',async e=>{
  const all=[...e.target.files],fs=all.slice(0,PMAX-d.pics.length);e.target.value='';if(!fs.length||waitPic())return;
  let bad=0;pwork=1;$('padd').disabled=true;$('padd').textContent=tr('ph0');
  for(const f of fs)try{const id=uidgen();await putPic(id,await shrink(f,1600,.82));d.pics=[...d.pics,id];keep();paintPics();paintErr()}catch{bad++}
  pwork=0;$('padd').disabled=false;$('padd').textContent=tr('pha');askKeep();
  if(bad)toast(tr('phx',bad));else if(all.length>fs.length)toast(tr('phm',PMAX));
});
$('pics').addEventListener('click',e=>{
  const id=e.target.closest('button')?.dataset.rpic;if(!id)return;const o=d,was=d.pics;d.pics=was.filter(x=>x!==id);changed();
  toast(tr('phr'),()=>{if(d===o){d.pics=was;changed()}})
});
document.addEventListener('click',async e=>{const id=e.target.closest?.('[data-pic]')?.dataset.pic;if(!id)return;
  let b;try{b=await getPic(id)}catch{}if(!b)return toast(tr('phg'));
  pshow=b;const im=$('pv').querySelector('img');URL.revokeObjectURL(im.src);im.src=URL.createObjectURL(jpg(b));im.alt=tr('ph');$('pv').showModal()});
$('pvc').addEventListener('click',()=>$('pv').close());
$('pv').addEventListener('click',e=>{if(e.target===$('pv'))$('pv').close()});
/* Photos that no incident and no draft has any more, a day or older. The start of an id is the time it was made */
async function sweep(){
  const used=new Set([...Object.values(L.items).flatMap(v=>v.pics||[]),...(L.draft?.pics||[]),...d.pics]);
  try{
    const ks=(await pdo('readonly',o=>o.getAllKeys())).filter(k=>{
      const id=String(k).replace(/^t\//,'');return!used.has(id)&&!(Date.now()-parseInt(id.slice(0,8),36)<864e5)
    });
    if(ks.length)await pdo('readwrite',o=>{ks.forEach(k=>o.delete(k))})}catch{}
}
/* for a backup: the photos of these records as text. gone: how many are not on this device */
async function packPics(items){
  const photos={};let gone=0;if(canPic)for(const id of new Set(Object.values(items).flatMap(v=>v.pics||[]))){
    try{const b=await getPic(id);if(!b)throw 0;photos[id]=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(jpg(b))})}catch{gone++}}
  return{photos,gone};
}
/* takes in the photos that saved incidents name and this device does not have */
async function unpackPics(ph){
  let n=0;if(!canPic||!ph||typeof ph!=='object')return n;
  try{const has=new Set(await pdo('readonly',o=>o.getAllKeys()));
    for(const id of new Set(Object.values(L.items).flatMap(v=>v.pics||[]))){
      const t=Object.hasOwn(ph,id)&&ph[id];if(has.has(id)||typeof t!=='string'||t.length>6e6)continue;
      try{await putPic(id,Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer);n++}catch{}}
  }catch{}
  return n;
}

