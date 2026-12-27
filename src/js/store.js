const uidgen=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const KEY='wca-incident-log';
/* dev: this browser. It is in the ids of the counts made here */
const fresh=()=>({items:{},cur:'',dev:uidgen(),draft:null,opt:{name:true,link:true,time:false}});
let L=fresh(),lsOK=true,d=blank(),flt='all',R=[],RT={},undo=null,tt,offl=false;
const load=k=>{
  try{
    const v=JSON.parse(localStorage.getItem(k));if(!v?.items)return null;delete v.uid;delete v.dirty;return{...fresh(),...v,opt:{...fresh().opt,...v.opt}}
  }catch{return null}
};
let raw='',shFile=null;
const keep=()=>{L.draft=d;shFile=null;const s=JSON.stringify(L);try{localStorage.setItem(KEY,s);raw=s;lsOK=true}catch{lsOK=false}};
/* The widget can open a new tab each time. A tab that comes back takes what another tab has saved since, or its next save would write over it */
const catchUp=()=>{
  let s;try{s=localStorage.getItem(KEY)}catch{}if(!s||s===raw||!lsOK)return;const v=load(KEY);if(!v)return;raw=s;L=v;
  d={...blank(),...L.draft};fill();render();counts(true)
};
for(const e of['storage','focus','pageshow'])addEventListener(e,()=>catchUp());
document.addEventListener('visibilitychange',()=>document.hidden||catchUp());

const pad=n=>String(n).padStart(2,'0');
const toInput=iso=>{const t=new Date(iso);return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}T${pad(t.getHours())}:${pad(t.getMinutes())}`};
/* newest first, closed ones (done) last */
const comps=()=>Object.entries(L.items).filter(([,v])=>v.kind==='comp').sort((a,b)=>!!a[1].done-!!b[1].done||(a[1].at<b[1].at?1:-1));
/* todo: kept to finish later. Those stay out of the report, the list and the counts: todos() has them, every() has all */
const every=(c=L.cur)=>Object.entries(L.items).filter(([,v])=>v.kind==='inc'&&v.comp===c).map(([id,v])=>({...blank(),...v,id}))
    .sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:a.id<b.id?-1:1);
const incs=c=>every(c).filter(i=>!i.todo),todos=c=>every(c).filter(i=>i.todo);
/* incidents and counts changed since the last backup, of one competition or all */
const unsaved=c=>{const t=Date.parse(L.bk)||0;return Object.values(L.items).filter(v=>['inc','tally'].includes(v.kind)&&(!c||v.comp===c)&&(v.upd||0)>t).length};

const topics=()=>{const m=Object.fromEntries(TOP.map(([key,name,code,a,b],n)=>[key,{key,name,code,lines:[...a,...b],ord:n,hidden:false}]));
  for(const v of Object.values(L.items))if(v.kind==='topic'){
    const ls=v.lines||[],add=v.v>=2?[]:TOP.find(t=>t[0]===v.key)?.[4]||[];m[v.key]={...v,lines:[...new Set([...ls,...add])]}
  }
  return Object.values(m).sort((a,b)=>a.ord-b.ord)};
/* A line's count can be in more than one record: this browser's own (tid) and those from files or from before ids had dev. Each browser writes new counts only to its own, so two that began from the same file still add up. raws: the records. tallies: one sum per line */
const raws=(c=L.cur)=>Object.entries(L.items).filter(([,v])=>v.kind==='tally'&&v.comp===c&&v.n>0);
const tallies=c=>{const m=new Map();for(const[,v]of raws(c)){const k=v.topic+'|'+v.text,o=m.get(k);m.set(k,o?{...o,n:o.n+v.n}:{...v})}return[...m.values()]};
const recsOf=(k,x)=>raws().filter(([,v])=>v.topic===k&&v.text===x),sumOf=(k,x)=>recsOf(k,x).reduce((a,[,v])=>a+v.n,0);
const tid=(k,x)=>{
  let a=5381,b=52711;
  for(const c of k+'|'+x){
    const n=c.codePointAt(0);a=Math.imul(a,33)^n;b=Math.imul(b,31)+n|0
  }return'n-'+L.cur+'-'+(a>>>0).toString(36)+(b>>>0).toString(36)+'-'+L.dev
};
const saveTopic=(t,ch)=>{const{key,name,code,lines,ord,hidden}={...t,...ch};put('topic-'+key,{kind:'topic',v:2,key,name,code,lines,ord,hidden})};

/* saving, in this browser */
const put=(id,v)=>{if(v)L.items[id]={...v,upd:Date.now()};else delete L.items[id]};
const commit=()=>{keep();render();askKeep()};
/* asks the browser not to clear this site's data by itself. It may say no */
let asked=false;
async function askKeep(){if(asked)return;asked=true;try{if(!await navigator.storage.persisted())await navigator.storage.persist()}catch{}}
function status(){
  $('sbad').textContent=lsOK?'':tr('s3');
  $('sync').textContent=tr(lsOK?'s4':'s3')+(offl?' · '+tr('soff'):'');
}

