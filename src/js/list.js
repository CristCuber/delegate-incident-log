let B,tdo=false;
const noAct=c=>incs(c).filter(i=>['note','fb'].includes(i.dest)&&!i.act.trim());
function paintBk(){
  const n=unsaved(),c=$('bkc');c.hidden=!n&&!L.bk;c.classList.toggle('on',n>0);
  c.querySelector('b').textContent=n?tr('bc1',n):tr('bc0');c.querySelector('span').textContent=bkText();
}
function paintTd(){
  const a=todos(),e=$('todo'),day=new Date().toDateString(),f=document.activeElement?.id==='tdb';e.hidden=!a.length;if(!a.length)tdo=false;
  const row=i=>{
    const t=new Date(i.at),at=when(t,{...(t.toDateString()!==day&&{day:'numeric',month:'short'}),hour:'2-digit',minute:'2-digit'});
    const x=i.dest==='wic'?tr('priv'):[who(i),i.what.trim()||i.act.trim()].filter(Boolean).join(': ')||place(i)||tr('tdx');
    return`<div class="tdr"><button type="button" data-td="${esc(i.id)}"><small>${esc(at)}</small>`
      +`<span>${esc(x.length>120?x.slice(0,120)+'…':x)}</span><i class="go2">${tr('tdf')}</i></button>`
      +`<button type="button" data-tdx="${esc(i.id)}" aria-label="${esc(tr('tdd'))}">×</button></div>`
  };
  e.innerHTML=!a.length?'':`<button type="button" id="tdb" aria-expanded="${tdo}"><b>${a.length}</b><span>${tr('td')}</span>`
    +`<i class="go2">${tr(tdo?'tdh':'tds')}</i></button>`+(tdo?a.map(row).join(''):'');
  if(f)$('tdb')?.focus();
}
/* seen: the incidents for the WIC that were opened in the list. They start closed, since others may see the screen */
const seen=new Set();let seenC='';
/* pos: how far each page was scrolled, in one column. from: w when an incident was opened from the box of what is left */
let pos={},from='';
/* rv: what the report shows, l the incidents or t the text. pgk: the page that is open, as a key of pos */
let rv='l';const pgk=()=>tab==='r'&&rv==='t'?'t':tab;
function paintV(){document.body.dataset.view=rv;for(const b of $('seg').children)b.setAttribute('aria-pressed',b.dataset.v===rv)}
/* the text opens at its top, the list where it was. Beside the form, the page moves only when what was picked would be out of sight */
function setV(v){
  if(v===rv)return NQ.matches&&scrollTo(0,0);
  const y=scrollY;pos[rv==='t'?'t':'r']=y;rv=v;paintV();paintWs();const to=v==='t'?0:pos.r||0;
  if(NQ.matches||(v==='t'?y:to)>innerHeight/2)scrollTo(0,to);
}
/* Ws: what still needs a look. wo: the box shows all of it. In one column, 3 or more fold into one line, but not a name that may be in the text for the WIC. Beside the text, only that one is shown */
let Ws=[],wo=false;
function paintWs(){
  const top=Ws.filter(w=>w[1]==='w1'),rest=Ws.filter(w=>w[1]!=='w1'),Q=rv==='t'?top:Ws,had=document.activeElement?.id==='wtg';
  const row=w=>`<button type="button" data-w="${w[1]}" data-i1="${esc(w[2])}"><span>${esc(w[0])}</span><i class="go2">${tr('op')}</i></button>`;
  const more=()=>`<button type="button" id="wtg" aria-expanded="${wo}"><span>${tr(top.length?'wn2':'wn1',rest.length)}</span>`
    +`<i class="go2">${tr(wo?'tdh':'tds')}</i></button>`;
  $('warns').innerHTML=NQ.matches&&Q.length>2?top.map(row).join('')+more()+(wo?rest.map(row).join(''):''):Q.map(row).join('');
  if(had)$('wtg')?.focus({preventScroll:true});
}
/* the incidents that go into the report */
const inRep=()=>[...B.fb,...B.nt,...B.cm],hasThai=i=>thai(i.what+i.act+i.ask);
/* what still needs a look, as [text, kind, id of the first incident] */
function toCheck(){
  const all=inRep(),W=[],nos=a=>a.map(i=>(i.dest==='note'?DN.note+' ':'')+B.no[i.id]).join(', ');
  /* a part of a name that is still in the text for the WIC */
  const named=i=>{
    const x=scrub(i.what+' '+i.act+' '+i.ask,i).toLowerCase();
    return ppl(i).flatMap(m=>m.name.trim().split(/\s+/)).some(p=>p.length>2&&x.includes(p.toLowerCase()))
  };
  const bare=i=>!i.what.trim()&&(i.dest!=='common'||!i.act.trim()&&!known(i.topic));
  for(const[k,a]of[
    ['w1',B.fb.filter(i=>anon(i)&&named(i))],
    ['w2',B.fb.filter(i=>!i.wrc&&!i.wic)],
    ['w4',all.filter(bare)],
    ['w6',noAct()],
    ['w3',all.filter(i=>i.open)],
    ['w5',all.filter(hasThai)]])if(a.length)W.push([tr(k,nos(a)),k,a[0].id]);
  const td=todos().length;if(td)W.push([tr('w7',td),'w7','']);
  /* does not name the WIC: others may see the screen */
  if(B.un.length&&!L.items[L.cur]?.done)W.push([tr('w8',B.un.length),'w8','']);
  return W;
}
/* the row of filters over the list */
function paintFlt(){
  const all=B.all,e=$('flt'),cnt=k=>(k==='all'?all:all.filter(i=>k==='open'?i.open:i.dest===k)).length,x=e.scrollLeft;
  /* the filter says what the closed cards say, not that they are for the WIC */
  const fs=[['all',tr('all')],['open',tr('fu')],...DE.map(x=>[x[0],x[0]==='wic'?tr('priv'):lx(x[1])])];
  e.innerHTML=(per?`<button data-nf aria-pressed="true" aria-label="${esc(tr('hx',per.name))}">${esc(per.name)} ×</button>`:'')
    +fs.filter(f=>f[0]==='all'||cnt(f[0])||flt===f[0])
      .map(f=>`<button data-f="${f[0]}" aria-pressed="${flt===f[0]}">${f[1]} ${cnt(f[0])}</button>`).join('');
  swipeTo(e,x,e.querySelector(`[data-f="${flt}"]`));
}
/* one incident in the list. his: how many others its competitors have */
function card(i,his){
  const no=B.no[i.id],id=esc(i.id),open=i.open?`<span style="color:var(--red);font-weight:600">${tr('fu')}</span>`:'';
  const box=(m,x,b)=>`<article class="item" data-id="${id}"><div class="m">${m}</div>${x}<div class="b">${b}</div></article>`;
  const at=`<span>${esc(when(i.at))}</span>`,note=(k,x)=>`<p class="hint">${tr(k)}: ${esc(x)}</p>`;
  if(i.dest==='wic'&&!seen.has(i.id))return box(`<span class="tag" data-t="skip">${tr('priv')}</span>${at}${open}`,'',`<button data-see="${id}">${tr('see')}</button>`);
  const name=i.dest==='common'&&topics().find(t=>t.key===i.topic)?.name||lx(DN[i.dest]||'');
  return box(
    `<span class="tag" data-t="${esc(i.dest)}">${esc((no?no+' ':'')+name)}</span>`
      +(i.dest==='fb'?`<span>${[i.wrc&&'WRC',i.wic&&'WIC'].filter(Boolean).join(' + ')}</span>`:'')+at+open,
    `<strong>${esc([place(i),who(i)].filter(Boolean).join(' · '))||tr('noev')}</strong><p>${esc(i.what)}</p>`
      +(i.act?note('dc',i.act):'')+(i.regs.length?note('rg',i.regs.join(', ')):'')
      +(canPic&&i.pics.length?`<div class="pics">${picH(i.pics)}</div>`:''),
    `<button data-edit="${id}">${tr('edit')}</button>`
      +(his?`<button data-his="${id}">${tr('hb',his)}</button>`:'')
      +(i.open?`<button data-done="${id}">${tr('done')}</button>`:'')
      +(i.dest==='wic'?`<button data-see="${id}">${tr('hide')}</button>`:'')
      +`<button class="del" data-del="${id}">${tr('del')}</button>`)
}
/* the incidents that the search, the filter and the picked competitor leave, newest first */
function paintItems(){
  const all=B.all,q=$('q').value.trim().toLowerCase(),pp=new Map(all.map(i=>[i,ppl(i)]));
  const his=i=>all.filter(j=>j!==i&&meet(pp.get(i),pp.get(j))).length;
  const show=all.filter(i=>(!per||meet(per.p,pp.get(i)))
    &&(flt==='all'||(flt==='open'?i.open:i.dest===flt))
    &&(!q||[who(i),i.what,i.act,i.ask,i.regs.join(' '),place(i)].join(' ').toLowerCase().includes(q))).reverse();
  $('items').innerHTML=show.map(i=>card(i,his(i))).join('')||`<p class="empty">${tr(all.length?'nomatch':'emp')}</p>`;
  hydrate();
}
/* under the report text: what to tick on the WCA form, and the text for the WIC */
function paintFlds(){
  const f=(k,l,v)=>!v?'':`<div class="fld"><div><span class="hint">${tr(l)}</span><br><b>${esc(v)}</b></div>`
    +`<div class="sh"><button data-copy="${k}">${tr('cp')}</button></div></div>`;
  const mail=()=>{
    const n=B.pv.length,u=B.un.length,x=(a,t,c)=>`<button type="button" ${a}${c||''}>${tr(t)}</button>`,sh=canShare?x('data-share','shr'):'';
    if(!n)return'';
    const says=u?`<b>${tr('f6',u)}</b><br><span class="hint">${tr('f5')}</span>`+(n>u?`<br><span class="hint">${tr('f7',n-u)}</span>`:''):`<b>${tr('f7',n)}</b>`;
    const does=u?x('data-copy="mail"','cp')+sh+x('data-sent="1"','snt',' class="pri"'):x('data-copy="mail"','cpa')+sh+x('data-sent=""','uns');
    return`<div class="fld" id="mailf"><div>${says}</div><div class="sh">${does}</div></div>`
  };
  $('flds').innerHTML=f('wrc','f3',B.wrc)+f('wic','f4',B.wic)+mail();
}
/* paints all that depends on what is saved */
function render(){
  const cs=comps();if(!L.items[L.cur]&&cs.length)L.cur=cs[0][0];
  paintC(cs);if(seenC!==L.cur){seenC=L.cur;seen.clear();pos={};wo=false;rv='l';if($('toast').dataset.b==='look')$('toast').hidden=true}
  paintEv();
  if(wcaOf()!==pcur){pcur=wcaOf();getP()}
  B=build();if(per&&per.comp!==L.cur)per=null;
  $('cnt').textContent=B.all.length||'';
  $('q').hidden=$('flt').hidden=!B.all.length;
  paintFlt();paintItems();paintH();
  $('oname').checked=L.opt.name;$('olink').checked=L.opt.link;$('otime').checked=L.opt.time;
  $('out').textContent=B.text;
  $('cnt2').textContent=tr(L.opt.name&&inRep().some(i=>!anon(i)&&who(i))?'nmy':'nmn');
  Ws=toCheck();paintWs();
  $('rn').hidden=!Ws.length;$('rn').textContent=Ws.length;paintBk();paintTd();
  const th=inRep().some(hasThai);$('trb').hidden=!th;if(!$('trp').hidden&&(!th||trC!==L.cur))trShow(false);
  paintFlds();paintBar();topicChips();
  document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===d.topic));counts();status();
}

/* Other incidents of a competitor at the open competition. A WCA ID decides when both have one, else the name. per: the people that the list is narrowed to */
let per=null;
const nk=n=>flat(ROMAN(n.trim())),same1=(x,y)=>x.wid.trim()&&y.wid.trim()?x.wid.trim()===y.wid.trim():!!x.name.trim()&&nk(x.name)===nk(y.name);
const meet=(a,b)=>a.some(x=>b.some(y=>same1(x,y)));
const sure=(a,b)=>a.some(x=>x.wid.trim()&&b.some(y=>x.wid.trim()===y.wid.trim()));
const narrow=i=>{
  per={comp:L.cur,p:ppl(i),name:ppl(i).map(m=>m.name.trim()||m.wid.trim()).filter(Boolean).join(', ')};flt='all';$('q').value='';
  if(NQ.matches){pos[pgk()]=scrollY;tab='r'}rv='l';render();counts(true);$('list').scrollIntoView()
};
function paintH(){
  const me=ppl(d),h=me.some(m=>m.name.trim()||m.wid.trim())?incs().filter(i=>i.id!==d.id&&meet(me,ppl(i))).reverse():[];
  $('hist').hidden=!h.length;if(!h.length)return $('hist').innerHTML='';
  const cut=t=>t.length>90?t.slice(0,90)+'…':t,warned=h.some(i=>i.dest!=='wic'&&i.act.includes('Warning given.')&&sure(me,ppl(i)));
  /* what stays out of the report is not shown here, and the line does not tell which kind it is: others may see the screen */
  const says=i=>OFF(i.dest)?tr('priv'):[place(i),cut([i.what.trim(),i.act.trim()].filter(Boolean).join(' → '))].filter(Boolean).join(': ')||lx(DN[i.dest]);
  $('hist').innerHTML=`<b>${tr('h1n',h.length)}</b>`+(warned?` <b style="color:var(--red)">${tr('hw')}</b>`:'')
    +h.slice(0,3).map(i=>`<p>${esc(says(i))}${sure(me,ppl(i))?'':` <span class="hint">(${tr('hnm')})</span>`}</p>`).join('')
    +`<button type="button" id="hgo">${tr('hall')}</button>`;
}
