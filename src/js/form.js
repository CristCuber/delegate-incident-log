/* form */
function chips(){
$('evs').innerHTML=EV.map(e=>`<button type="button" data-ev="${e[0]}" title="${e[1]}"><i class="cubing-icon ${e[0]==='fto'?'unofficial':'event'}-${e[0]}" aria-hidden="true"></i>${e[2]}</button>`)
    .join('');
$('rds').innerHTML=RD.map(r=>`<button type="button" data-rd="${r[0]}">${r[1]}</button>`).join('');
$('ats').innerHTML=AT.map(a=>`<button type="button" data-att="${a}"${a[0]==='E'?` title="Extra attempt ${a[1]}"`:''}>${a}</button>`).join('');
$('pres').innerHTML=PRE.map((p,n)=>`<button type="button" data-pre="${n}">${lx(p[0])}</button>`).join('');
$('acts').innerHTML=ACT.map((p,n)=>`<button type="button" data-act="${n}">${lx(p[0])}</button>`).join('')+`<button type="button" id="acw">${tr('aw')}</button>`;
$('dest').innerHTML=DE.map(x=>`<button type="button" data-dest="${x[0]}" data-t="${x[0]}">${lx(x[1])}<small>${lx(x[2])}</small></button>`).join('');
}
const texts=[...document.querySelectorAll('[data-k]')];
function people(){
  $('more').innerHTML=d.more.map((m,n)=>`<div class="pp"><div><label class="lab" for="m-name-${n}">${tr('pn',n+2)}</label><div class="pf"><input id="m-name-${n}" data-m="name" data-n="${n}" autocomplete="off" value="${esc(m.name)}"></div></div><div><label class="lab" for="m-wid-${n}">WCA ID</label><input id="m-wid-${n}" data-m="wid" data-n="${n}" maxlength="10" autocomplete="off" spellcheck="false" value="${esc(m.wid)}"></div><div><label class="lab" for="m-att-${n}">${tr('pa')}</label><select id="m-att-${n}" data-m="att" data-n="${n}"><option value="">${tr('same')}</option>${AT.map(a=>`<option value="${a}"${m.att===a?' selected':''}>${a}</option>`).join('')}</select></div><div style="align-self:end"><button type="button" data-rmp="${n}">${tr('pr')}</button></div></div>`)
      .join('');
}
const topicChips=()=>{
  $('topc').innerHTML=topics().filter(t=>!t.hidden||t.key===d.topic).map(t=>`<button type="button" data-topic="${esc(t.key)}">${esc(t.name)}</button>`)
      .join('')+`<button type="button" data-topic="other">${tr('oth')}</button>`
};
let tab='f',ed=false;
/* the report is a page of its own only in one column. With two it is always there, beside the form */
const NQ=matchMedia('(max-width:959px)'),pageNow=()=>tab==='r'&&!NQ.matches?'f':tab;
/* back to where the page was. The tab that is already open goes to its top */
const goTab=t=>{const same=t===tab;pos[pgk()]=scrollY;tab=t;counts(true);if(NQ.matches)scrollTo(0,same?0:pos[pgk()]||0);spy()};
/* one column, after an edit: to the box it was opened from, or to the incident in the list */
const back=id=>{if(!NQ.matches)return;if(tab!=='r'){tab='r';counts(true)}pos.f=0;
  if(from==='w'&&Ws.length){wo=true;paintWs();return rv==='t'?scrollTo(0,0):$('warns').scrollIntoView()}
  rv='l';paintV();paintWs();
  const e=[...$('items').children].find(x=>x.dataset.id===id);if(!e)return $('list').scrollIntoView();e.scrollIntoView({block:'center'});e.classList.add('hit')};
/* a row to swipe: back to where it was, then only as far as needed to show b */
const swipeTo=(e,x,b)=>{e.scrollLeft=x;if(!b||e.scrollWidth<=e.clientWidth)return;const p=e.getBoundingClientRect(),q=b.getBoundingClientRect(),g=40;
  if(q.left<p.left+g)e.scrollLeft-=p.left+g-q.left;else if(q.right>p.right-g)e.scrollLeft+=q.right-p.right+g};
/* marks the subheading in view. jk: the one that was pressed, which may be too near the end of the page to reach the top. jy: where that left the page */
let jk='',jy=-1;const heads=()=>[...$('tops').querySelectorAll('[data-h],[data-tn]')],hk=x=>x.dataset.h||x.dataset.tn;
function spy(){
  if(tab!=='q'||!NQ.matches)return;if(Math.abs(scrollY-jy)>2)jk='';
  const y=$('jump').getBoundingClientRect().bottom+24,h=heads(),k=jk||hk(h.filter(x=>x.getBoundingClientRect().top<=y).pop()||h[0]||{dataset:{}});
  for(const b of $('jump').children)if(b.dataset.j===k){
    if(!b.hasAttribute('aria-current')){b.setAttribute('aria-current','true');swipeTo($('jump'),$('jump').scrollLeft,b)}
  }else b.removeAttribute('aria-current');
}
addEventListener('scroll',spy,{passive:true});
function sides(){const to=NQ.matches?$('list').parentElement:$('cdsk');if($('cbar').parentElement!==to)to.append($('cbar'));paintWs();counts(true)}
function counts(force){
  const pg=pageNow();document.body.dataset.tab=pg;paintV();for(const k of['f','q','r'])$('tab'+k).setAttribute('aria-pressed',pg===k);
  $('log').hidden=pg!=='f';$('count').hidden=pg!=='q';$('qe').textContent=tr(ed?'qd':'qe');growAll();
  const jt=tallies();$('qc').hidden=ed;$('qc').disabled=!jt.length;const jx=$('jump').scrollLeft;
  $('jump').innerHTML=topics().filter(t=>!t.hidden||jt.some(v=>v.topic===t.key)).map(t=>{
    const n=jt.filter(v=>v.topic===t.key).reduce((a,v)=>a+v.n,0);
    return`<button type="button" data-j="${esc(t.key)}">${esc(t.name)}${n?`<b>${n}</b>`:''}</button>`
  }).join('');
  $('jump').scrollLeft=jx;
  const a=document.activeElement;if(!force&&a?.tagName==='INPUT'&&$('tops').contains(a))return spy();
  const fk=$('tops').contains(a)&&a.dataset.fk,ty=tallies(),es=incs().filter(i=>i.dest==='common');
  const typed=[...$('tops').querySelectorAll('[data-own]')].map(e=>[e.dataset.own,e.value]),fo=a?.dataset?.own;
  $('tops').innerHTML=topics().map(t=>{
    const mine=ty.filter(v=>v.topic===t.key);if(t.hidden&&!mine.length)return'';
    const ls=[...new Set([...t.lines,...mine.map(v=>v.text)])],k=esc(t.key);
    return(ed?`<div class="te"><input data-tn="${k}" aria-label="${tr('tn')}" value="${esc(t.name)}"><input data-tc="${k}" aria-label="${tr('tc')}" maxlength="5" value="${esc(t.code)}"></div>`:`<div class="th"><h3 data-h="${k}">${esc(t.name)}</h3><button type="button" data-do="clr" data-k2="${k}" aria-label="${tr('ctl',esc(t.name))}"${mine.length?'':' disabled style="visibility:hidden"'}>${tr('ct')}</button></div>`)
        +
    ls.map(x=>{
      const n=mine.find(v=>v.text===x)?.n||0,at=`data-k2="${k}" data-x="${esc(x)}"`;
      return`<div class="tl">`+(ed?`<span>${esc(x)}</span><button type="button" data-do="rml" ${at} aria-label="${tr('rm',esc(x))}">×</button>`:`<button type="button" class="inc${n?' on':''}" data-do="inc" data-fk="i${esc(tid(t.key,x))}" ${at}><span>${esc(x)}</span><b>${n}</b></button><button type="button" data-do="dec" data-fk="d${esc(tid(t.key,x))}" ${at} aria-label="${tr('less',esc(x))}"${n?'':' disabled style="visibility:hidden"'}>−</button>`)
          +'</div>'
    }).join('')+
    `<form class="ta" data-addl="${k}"><input data-own="${k}" aria-label="${esc(t.name)}: ${tr(ed?'ln':'own')}" placeholder="${tr(ed?'ln':'own')}" autocomplete="off"><button>${tr('addl')}</button></form>`+(ed?`<button type="button" data-do="rmt" data-k2="${k}" style="margin-top:8px">${tr('rmt')}</button>`:'')}).join('')+
    (ed?`<form class="ta nt" data-addt><input aria-label="${tr('tnew')}" placeholder="${tr('tnew')}"><input aria-label="${tr('tc')}" placeholder="${tr('tc')}" maxlength="5"><button>${tr('addl')}</button></form>`:'');
  for(const[k,v]of typed){const e=$('tops').querySelector(`[data-own="${k}"]`);if(e)e.value=v}
  if(fo!==undefined)$('tops').querySelector(`[data-own="${fo}"]`)?.focus();
  if(fk)$('tops').querySelector(`[data-fk="${fk}"]`)?.focus();
  spy();
}
/* Events that the open competition does not hold, known when it came from the WCA website. An incident being edited keeps the event it has */
function paintEv(){
  const evs=L.items[L.cur]?.evs,off=e=>!!evs?.length&&!evs.includes(e);let any=false;
  if(!d.id&&off(d.ev)&&d.ev)d.ev='';
  document.querySelectorAll('[data-ev]').forEach(b=>{
    const e=b.dataset.ev,no=e!=='none'&&e!==d.ev&&off(e);b.disabled=no;any||=no;b.setAttribute('aria-pressed',e===(d.ev||'none'))
  });
  $('evh').hidden=!any;
  /* rounds: the last one is Final, so an event with 2 rounds has 1 and Final. Attempts: by the format of the round, or the longest format when no round is picked */
  const rs=roundsOf(d.ev),n=rs.length,rOff=v=>n>0&&v!=='f'&&+v>=n;
  if(!d.id&&d.rd&&rOff(d.rd))d.rd=+d.rd===n?'f':'';
  const fs=d.rd&&n?[rs[d.rd==='f'?n-1:+d.rd-1]]:rs,mx=n?Math.max(...fs.map(f=>({1:1,2:2,3:3,m:3})[f]||5)):5,aOff=a=>/^\d$/.test(a)&&+a>mx;
  if(!d.id){if(aOff(d.att))d.att='';d.more.forEach((m,x)=>{if(aOff(m.att)){m.att='';const e=$('m-att-'+x);if(e)e.value=''}})}
  document.querySelectorAll('[data-rd]').forEach(b=>{const v=b.dataset.rd;b.disabled=v!==d.rd&&rOff(v);b.setAttribute('aria-pressed',v===d.rd)});
  document.querySelectorAll('[data-att]').forEach(b=>{const v=b.dataset.att;b.disabled=v!==d.att&&aOff(v);b.setAttribute('aria-pressed',v===d.att)});
  document.querySelectorAll('[data-m=att] option').forEach(o=>{o.disabled=!o.selected&&aOff(o.value)});
  $('rdh').hidden=!n;if(n)$('rdh').textContent=tr('rdh',n);
  $('grph').hidden=!grpAuto||d.grp!==grpAuto;
}
/* Phones (the same width as in the style sheet): the fields used less are moved into #mb, which folds. Its button tells what is in there. Editing opens it */
const MQ=matchMedia('(max-width:700px)');let mo=false;
function fold(){
  const m=MQ.matches;
  if($('rmob').contains($('fw'))!==m){const r=$(m?'rmob':'rmain');r.append($('fw'),$('fg'),$('ft'));r.after($('more'),$('addp'))}
  if($('pick').contains($('destf'))!==m)m?$('pick').append($('destf')):$('opl').before($('destf'));
  paint();
}
function paintMo(){
  const m=MQ.matches,n=ppl(d).length-1;$('mb').hidden=m&&!mo;$('mt').setAttribute('aria-expanded',mo);
  $('msum').textContent=[d.wid,d.grp&&tr('grp')+' '+d.grp,n&&tr('ms2',n),d.regs.join(', '),d.open&&tr('fu')].filter(Boolean).join(' · ')||tr('ms0');
}
/* Something of this incident is in the form. The event and round do not count: they stay from the one before */
const begun=()=>!!(d.att||d.name.trim()||d.wid||d.what.trim()||d.act.trim()||d.ask.trim()||d.regs.length||d.pics.length||d.more
    .some(m=>m.name.trim()||m.wid.trim()));
/* the bar with Save. pk: the choice of place is open (phones). aw: the box for a written decision is open (phones) */
let pk=false,aw=false;
function paintBar(){
  const td=!!d.todo,sv=!!d.id&&!td,go=begun();
  $('fh').textContent=tr(sv?'h3':td?'h4':'h2');$('fh').classList.toggle('new',!d.id);$('save').textContent=tr(sv?'sv2':'sv');
  $('later').textContent=tr(sv?'cancel':go||td?'la2':'la1');
  $('clear').textContent=tr(td?'cancel':'clr');$('clear').style.visibility=!sv&&(go||td||d.ev||d.rd)?'':'hidden';
  $('pick').hidden=!pk||!MQ.matches;$('goes').setAttribute('aria-expanded',pk);$('gch').textContent=tr(pk?'qd':'gc');
  $('gtag').dataset.t=d.dest;$('gtag').textContent=lx(DN[d.dest]||'');
  $('gsub').textContent=d.dest!=='common'?'':topics().find(t=>t.key===d.topic)?.name||(go?tr('oth'):'');
  const own=ACT.reduce((x,a)=>x.replace(a[1],''),d.act).trim();$('act').hidden=MQ.matches&&!aw&&!own;$('acw')?.setAttribute('aria-pressed',!$('act').hidden);
}
MQ.addEventListener('change',fold);
$('mt').addEventListener('click',()=>{mo=!mo;if(!d.id){L.opt.mb=mo;keep()}paintMo()});
/* a common incident says what happened by its subheading, or in words */
const known=k=>topics().some(t=>t.key===k);
/* What is missing before it can be saved. er: the message now shown, until that is filled in */
const lacks=()=>d.pics.length||d.what.trim()||d.act.trim()?'':d.dest!=='common'?'what':!known(d.topic)?'top':d.ev||d.name.trim()?'':'ev';let er='';
/* the fields for what happened and the decision are as high as their text */
function grow(e){
  if(!e.offsetParent)return;const y=scrollY;e.style.height='';const h=e.scrollHeight+e.offsetHeight-e.clientHeight;
  if(h>e.offsetHeight)e.style.height=h+'px';if(scrollY!==y)scrollTo(0,y)
}
const growAll=()=>{grow($('what'));grow($('act'))};
const paintErr=()=>{
  if(er!==lacks())er='';const no=er==='what'||er==='top';$('werr').hidden=!no;$('werr').textContent=tr(er==='top'?'t1c':'t1');
  $('eerr').hidden=er!=='ev';$('what').setAttribute('aria-invalid',no)
};
function paint(){
  paintErr();paintEv();paintMo();paintPics();paintH();
  for(const k of['dest','topic'])document.querySelectorAll(`[data-${k}]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===(d[k]||'')));
  document.querySelectorAll('[data-pre]').forEach(b=>b.setAttribute('aria-pressed',d.what.includes(PRE[b.dataset.pre][1])));
  document.querySelectorAll('[data-act]').forEach(b=>b.setAttribute('aria-pressed',d.act.includes(ACT[b.dataset.act][1])));
  for(const k of['wrc','wic','open'])$(k).checked=!!d[k];
  $('mfb').hidden=d.dest!=='fb';$('mcm').hidden=d.dest!=='common';$('mwic').hidden=d.dest!=='wic';$('wicn').hidden=!d.wic;
  $('widw').hidden=!d.wid||/^\d{4}[A-Z]{4}\d{2}$/.test(d.wid);
  $('regs').innerHTML=d.regs.map(r=>`<div class="reg"><b>${esc(r)}</b><span>${esc(RT[r]||'')}</span><button type="button" data-rm="${esc(r)}" aria-label="${tr('rm',esc(r))}">×</button></div>`)
      .join('');
  growAll();
}
function setLang(v){
  lang=v;document.documentElement.lang=v;
  for(const[a,f]of[['i',(e,t)=>e.textContent=t],['p',(e,t)=>e.placeholder=t],['a',(e,t)=>e.setAttribute('aria-label',
      t)]])document.querySelectorAll(`[data-${a}]`).forEach(e=>f(e,tr(e.dataset[a])));
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===v));
  chips();people();topicChips();paint();render();lastBk();closeP();paintP();if($('rq').value)hits();
}
document.querySelector('.lang').addEventListener('click',e=>{
  const v=e.target.closest('button')?.dataset.lang;if(v){setLang(v);try{localStorage.setItem(KEY+'-lang',v)}catch{}}
});
function fill(){
  er='';hush();pk=aw=false;d.more=(d.more||[]).map(m=>({...m}));d.pics=d.pics||[];opAuto=false;
  for(const e of texts)e.value=d[e.dataset.k]||'';$('name').fromList='';grpAuto=d.grp&&d.grp===groupOf()?d.grp:'';mo=!!(d.id||L.opt.mb);
  people();topicChips();paint()
}
const changed=()=>{paint();keep()};
$('more').addEventListener('input',e=>{
  const{m,n}=e.target.dataset;if(m==='wid')e.target.value=e.target.value.toUpperCase();d.more[n][m]=e.target.value;paintH();paintBar();keep()
});
$('addp').addEventListener('click',()=>{d.more.push({name:'',wid:'',att:''});people();paintEv();keep();$('m-name-'+(d.more.length-1)).focus()});
for(const k of['f','q','r'])$('tab'+k).addEventListener('click',()=>goTab(k));NQ.addEventListener('change',sides);
$('qe').addEventListener('click',()=>{ed=!ed;counts(true)});
const needComp=()=>{if(!L.items[L.cur])newComp(tr('t2'))};
/* Undo adds the old counts back, so taps made in between stay */
const clearN=(vs,m)=>{const o=vs.flatMap(v=>recsOf(v.topic,v.text));if(!o.length)return;o.forEach(([i])=>put(i,null));commit();counts(true);
  toast(m,()=>{o.forEach(([i,v])=>put(i,{...v,n:v.n+(L.items[i]?.n||0)}));commit();counts(true)})};
$('qc').addEventListener('click',()=>clearN(tallies(),tr('cad')));
/* adds to this browser's own count of a line. What it is short of when taking away comes off the other records */
const addN=(k,x,by)=>{
  const id=tid(k,x);let n=(L.items[id]?.n||0)+by;if(n>0)return put(id,{kind:'tally',comp:L.cur,topic:k,text:x,n});if(L.items[id])put(id,null);
  for(const[i,v]of recsOf(k,x)){if(!n)break;const m=Math.min(-n,v.n);put(i,v.n>m?{...v,n:v.n-m}:null);n+=m}};
$('tops').addEventListener('click',e=>{
  const b=e.target.closest('button'),s=b?.dataset;if(!s?.do)return;const t=topics().find(t=>t.key===s.k2);
  if(s.do==='inc'||s.do==='dec'){needComp();addN(s.k2,s.x,s.do==='inc'?1:-1);commit();return counts(true)}
  if(s.do==='clr')return clearN(tallies().filter(v=>v.topic===s.k2),tr('ctd',t.name));
  if(s.do==='rml'){
    const o=recsOf(s.k2,s.x),ls=t.lines;saveTopic(t,{lines:ls.filter(x=>x!==s.x)});o.forEach(([i])=>put(i,null));commit();counts(true);
    toast(tr('rmd'),()=>{saveTopic(t,{lines:ls});o.forEach(([i,v])=>put(i,v));commit();counts(true)})
  }
  if(s.do==='rmt'){
    if(tallies().some(v=>v.topic===s.k2)||incs().some(i=>i.topic===s.k2))return toast(tr('used'));saveTopic(t,{hidden:true});commit();
    counts(true);toast(tr('rmd'),()=>{saveTopic(t,{hidden:false});commit()})
  }
});
$('jump').addEventListener('click',e=>{
  const k=e.target.closest('button')?.dataset.j;if(!k)return;heads().find(x=>hk(x)===k)?.scrollIntoView();jk=k;jy=scrollY;spy()
});
const taken=(c,k)=>['a','c'].includes(c.toLowerCase())||topics().some(t=>!t.hidden&&t.key!==k&&t.code.toLowerCase()===c.toLowerCase());
$('tops').addEventListener('change',e=>{const{tn,tc}=e.target.dataset,k=tn||tc;if(!k)return;const v=e.target.value.trim(),t=topics().find(t=>t.key===k);
  if(!v||tc&&taken(v,k)){e.target.value=tn?t.name:t.code;return v&&toast(tr('dup'))}saveTopic(t,tn?{name:v}:{code:v});commit()});
$('tops').addEventListener('submit',e=>{e.preventDefault();const f=e.target,[a,c]=f.querySelectorAll('input'),v=a.value.trim();if(!v)return a.focus();
  if(f.dataset.addl){
    const k=f.dataset.addl,t=topics().find(t=>t.key===k),x=[...t.lines,...tallies().filter(z=>z.topic===k).map(z=>z.text)]
        .find(l=>l.toLowerCase()===v.toLowerCase())||v;
    if(!ed)needComp();if(!t.lines.includes(x))saveTopic(t,{lines:[...t.lines,x]});if(!ed)addN(k,x,1);
    a.value='';commit();counts(true);if(!ed)toast(`${x} (${sumOf(k,x)})`)}
  else{
    let code=c.value.trim()||v.split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,3);
    if(taken(code)){if(c.value.trim())return toast(tr('dup'));let n=98;while(taken(code+String.fromCharCode(n)))n++;code+=String.fromCharCode(n)}
    const all=topics();saveTopic({key:uidgen(),name:v,code,lines:[],ord:all[all.length-1].ord+1,hidden:false});commit();counts(true)}
});
const toggleText=(k,s)=>{d[k]=d[k].includes(s)?d[k].replace(s,'').replace(/ {2,}/g,' ').trim():(d[k].trim()+' '+s).trim();$(k).value=d[k]};
const addRegs=a=>{for(const r of a||[])if(!d.regs.includes(r))d.regs.push(r)};
for(const e of texts)e.addEventListener('input',()=>{
  if(e.id==='wid'){const p=e.selectionStart;e.value=e.value.toUpperCase();e.setSelectionRange(p,p)}d[e.dataset.k]=e.value;changed()
});
for(const k of['wrc','wic','open'])$(k).addEventListener('change',e=>{d[k]=e.target.checked;if(k==='open')opAuto=false;changed()});
for(const t of['click','input'])$('log').addEventListener(t,()=>hush(),true);
$('act').addEventListener('input',()=>{aw=true});
$('log').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const s=b.dataset;
  if(b.id==='goes'){pk=!pk;return paintBar()}
  if(b.id==='acw'){aw=$('act').hidden;paintBar();return $('act').hidden||$('act').focus()}
  if(b.id==='tdb'){tdo=!tdo;return paintTd()}
  if(s.td)return editInc(s.td);
  if(s.tdx)return remove([s.tdx],tr('t6'));
  if(s.ev==='none'){d.ev='';autoGrp();return changed()}
  for(const k of['ev','rd','att'])if(s[k]){d[k]=d[k]===s[k]?'':s[k];paintEv();autoGrp();return changed()}
  if(s.dest){d.dest=s.dest;return changed()}
  if(s.topic){d.topic=d.topic===s.topic?'':s.topic;return changed()}
  if(s.rmp){d.more.splice(s.rmp,1);people();paintEv();paintH();return keep()}
  if(b.id==='hgo')return narrow(d);
  if(s.pre||s.act){const p=(s.pre?PRE:ACT)[s.pre||s.act],k=s.pre?'what':'act',on=!d[k].includes(p[1]),was=goal(d.what),top=topOf(d.what);toggleText(k,p[1]);
    if(s.pre&&(d.topic||'')===top)d.topic=topOf(d.what);
    /* a place that was chosen by hand stays, but conduct always goes to the WIC */
    if(s.pre&&(d.dest===was||on&&p[3]==='wic'))d.dest=goal(d.what);
    /* a provisional extra waits for a decision on which result counts */
    if(p===PROV){if(on&&!d.open){d.open=opAuto=true;toast(tr('pvx'))}else if(!on&&opAuto)d.open=opAuto=false}
    if(on)addRegs(p[2]);else d.regs=d.regs.filter(r=>!(p[2]||[]).includes(r));return changed()}
  if(s.rm){d.regs=d.regs.filter(r=>r!==s.rm);return changed()}
  if(s.add){addRegs([s.add]);$('rq').value='';hits();$('rq').focus();return changed()}
});
function hits(){
  const q=$('rq').value.trim().toLowerCase();let h=[];
  if(q){
    const st=R.filter(r=>r[0].toLowerCase().startsWith(q));h=[...st,...(q.length>2?R.filter(r=>!st.includes(r)&&r[1].toLowerCase().includes(q)):[])].slice(0,30)
  }
  $('hits').hidden=!q;
  $('hits').innerHTML=h.map(r=>`<button type="button" data-add="${esc(r[0])}"><b>${esc(r[0])}</b>${esc(r[1])}</button>`)
      .join('')||`<p class="hint" style="padding:10px 12px">${R.length?tr('nr'):tr('nl')}</p>`;
}
$('rq').addEventListener('input',hits);
$('rq').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.target.value='';hits()}if(e.key!=='Enter')return;e.preventDefault();
  const f=$('hits').querySelector('[data-add]'),v=e.target.value.trim();
  if(f)f.click();else if(!R.length&&/^[0-9A-Z]{1,3}[0-9a-z]*\+*$/.test(v)){addRegs([v]);e.target.value='';hits();changed()}
});

