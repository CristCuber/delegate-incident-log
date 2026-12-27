/* form */
function chips(){
  const b=(at,x)=>`<button type="button" ${at}>${x}</button>`,row=(id,a,f)=>{$(id).innerHTML=a.map(f).join('')};
  row('evs',EV,e=>b(`data-ev="${e[0]}" title="${e[1]}"`,`<i class="cubing-icon ${e[0]==='fto'?'unofficial':'event'}-${e[0]}" aria-hidden="true"></i>${e[2]}`));
  row('rds',RD,r=>b(`data-rd="${r[0]}"`,r[1]));
  row('ats',AT,a=>b(`data-att="${a}"${a[0]==='E'?` title="Extra attempt ${a[1]}"`:''}`,a));
  row('pres',PRE,(p,n)=>b(`data-pre="${n}"`,lx(p[0])));
  row('acts',[...ACT,0],(p,n)=>p?b(`data-act="${n}"`,lx(p[0])):b('id="acw"',tr('aw')));
  row('dest',DE,x=>b(`data-dest="${x[0]}" data-t="${x[0]}"`,`${lx(x[1])}<small>${lx(x[2])}</small>`));
}
const texts=[...document.querySelectorAll('[data-k]')];
function people(){
  const row=(m,n)=>{
    const lab=(k,x)=>`<label class="lab" for="m-${k}-${n}">${x}</label>`,at=k=>`id="m-${k}-${n}" data-m="${k}" data-n="${n}"`;
    return`<div class="pp"><div>${lab('name',tr('pn',n+2))}<div class="pf"><input ${at('name')} autocomplete="off" value="${esc(m.name)}"></div></div>`
      +`<div>${lab('wid','WCA ID')}<input ${at('wid')} maxlength="10" autocomplete="off" spellcheck="false" value="${esc(m.wid)}"></div>`
      +`<div>${lab('att',tr('pa'))}<select ${at('att')}><option value="">${tr('same')}</option>`
      +AT.map(a=>`<option value="${a}"${m.att===a?' selected':''}>${a}</option>`).join('')+'</select></div>'
      +`<div style="align-self:end"><button type="button" data-rmp="${n}">${tr('pr')}</button></div></div>`
  };
  $('more').innerHTML=d.more.map(row).join('');
}
const topicChips=()=>{
  $('topc').innerHTML=topics().filter(t=>!t.hidden||t.key===d.topic).map(t=>`<button type="button" data-topic="${esc(t.key)}">${esc(t.name)}</button>`)
      .join('')+`<button type="button" data-topic="other">${tr('oth')}</button>`
};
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
  $('widw').hidden=!d.wid||isWid(d.wid);
  $('regs').innerHTML=d.regs.map(r=>`<div class="reg"><b>${esc(r)}</b><span>${esc(RT[r]||'')}</span><button type="button" data-rm="${esc(r)}" aria-label="${tr('rm',esc(r))}">×</button></div>`)
      .join('');
  growAll();
}
function setLang(v){
  lang=v;document.documentElement.lang=v;
  for(const[a,f]of[['i',(e,t)=>e.textContent=t],['p',(e,t)=>e.placeholder=t],['a',(e,t)=>e.setAttribute('aria-label',
      t)]])document.querySelectorAll(`[data-${a}]`).forEach(e=>f(e,tr(e.dataset[a])));
  $('f2').textContent=tr('f2',longDate(REGS_DATE));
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
  if(f)f.click();else if(!R.length&&isReg(v)){addRegs([v]);e.target.value='';hits();changed()}
});

