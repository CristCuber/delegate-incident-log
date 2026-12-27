/* report */
const thai=s=>/[\u0E00-\u0E7F]/.test(s),anon=i=>i.dest==='fb'&&i.wic;
const ppl=i=>[{name:i.name,wid:i.wid,att:i.att},...i.more.map(m=>({...m,att:m.att||i.att}))].filter((m,n)=>!n||m.name.trim()||m.wid.trim());
const scrub=(s,i)=>{
  for(const m of ppl(i))if(m.name.trim())s=s.split(m.name.trim()).join('the competitor');return s.replace(/\b\d{4}[A-Z]{4}\d{2}\b/gi,'[WCA ID removed]')
};
const place=i=>[EN[i.ev],i.rd&&(i.rd==='f'?'Final':'Round '+i.rd),i.grp.trim()&&'Group '
    +i.grp.trim(),i.att&&(i.att[0]==='E'?'extra attempt '+i.att[1]:'attempt '+i.att)].filter(Boolean).join(', ');
const stamp=iso=>new Date(iso).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const one=m=>[m.name.trim(),m.wid.trim()&&(m.name.trim()?`(${m.wid.trim()})`:m.wid.trim())].filter(Boolean).join(' ');
const attn=a=>a[0]==='E'?'extra attempt '+a[1]:'attempt '+a;
const who=i=>ppl(i).map(m=>one(m)+(m.att!==i.att?` (${attn(m.att)})`:'')).filter(Boolean).join(' and ');
const nth=n=>n+({1:'st',2:'nd',3:'rd'}[n]||'th');
/* one line per competitor, sharing the incident's number */
const line=(no,i)=>{const o=L.opt,x=[i.what.trim(),i.act.trim()].filter(Boolean).join(' ').replace(/\s*\n\s*/g,' ');
  return ppl(i).map((m,n,a)=>{
    const h=[o.name&&(m.name.trim()+(m.wid.trim()&&(m.name.trim()?`(${m.wid.trim()})`:m.wid.trim()))),(EN[i.ev]||'').replace(/ Cube$/,''),i.rd
        &&(i.rd==='f'?'Final round':nth(i.rd)+' round'),i.grp.trim()&&'group '
        +i.grp.trim(),m.att&&(m.att[0]==='E'?attn(m.att):nth(m.att)+' attempt'),o.time&&stamp(i.at)].filter(Boolean).join(', ');
    return`${no}. `+[h,n===a.length-1&&x].filter(Boolean).join(': ')}).filter((l,n,a)=>a.indexOf(l)===n).join('\n')};
function entry(no,i,full){
  const hide=!full&&anon(i),o=L.opt,t=s=>hide?scrub(s.trim(),i):s.trim();
  const head=[place(i),(full||o.time)&&stamp(i.at),!hide&&(full||o.name)&&who(i)].filter(Boolean).join(', ');
  const parts=[(head?`**${head}:** `:'')+(t(i.what)||'(no description)')];
  if(i.act.trim())parts.push('**Decision:** '+t(i.act));
  if(i.regs.length)parts.push('**Regulations:** '+i.regs.map(r=>o.link&&!full?`[${r}](${REGURL}${r})`:r).join(', '));
  if(!full&&i.dest==='fb'&&i.ask.trim())parts.push(`**Question for ${[i.wrc&&'WRC',i.wic&&'WIC'].filter(Boolean).join('/')||'WRC/WIC'}:** `+t(i.ask));
  const ind=/^\d/.test(no)?' '.repeat(no.length+1):'';
  return no+' '+parts.join('\n\n').split('\n').map((l,n)=>n&&l?ind+l:l).join('\n');
}
/* the ones for the WIC that were not marked as sent */
const unsent=c=>incs(c).filter(i=>i.dest==='wic'&&!i.sent);
function build(){
  const all=incs(),fb=all.filter(i=>i.dest==='fb'),nt=all.filter(i=>i.dest==='note'),cm=all.filter(i=>i.dest==='common'),pv=all.filter(i=>i.dest==='wic'),
      un=pv.filter(i=>!i.sent),no={};
  fb.forEach((i,n)=>no[i.id]=`A${n+1}`);nt.forEach((i,n)=>no[i.id]=`${n+1}`);
  const ts=topics(),ty=tallies(),known=new Set(ts.map(t=>t.key)),groups=[...ts,{key:'',name:'Other',code:'C',lines:[]}].map(t=>{
    const es=cm.filter(i=>t.key?i.topic===t.key:!known.has(i.topic)),tl=ty.filter(v=>t.key?v.topic===t.key:!known.has(v.topic)),
        ix=v=>{const n=t.lines.indexOf(v.text);return n<0?1e3:n};
    es.forEach((i,n)=>no[i.id]=t.code+(n+1));return{...t,es,tl:tl.sort((a,b)=>ix(a)-ix(b))}}).filter(g=>g.es.length||g.tl.length);
  const common=groups.map(g=>`#### ${g.name}\n\n`+[g.tl.map(v=>`- ${v.text} (${v.n})`).join('\n'),g.es.map(i=>line(no[i.id],i)).join('\n')].filter(Boolean)
      .join('\n\n')).join('\n\n');
  const sec=a=>a.map(i=>entry(no[i.id]+'.',i)).join('\n\n')||'None.';
  return{all,fb,nt,cm,pv,un,no,text:`### Incidents Requiring WRC/WIC Feedback\n\n${sec(fb)}\n\n### Noteworthy Incidents\n\n${sec(nt)}\n`+(common?`\n### Common Incidents\n\n${common}\n`:''),
  wrc:fb.filter(i=>i.wrc).map(i=>no[i.id]).join(', '),wic:fb.filter(i=>i.wic).map(i=>no[i.id]).join(', '),
  /* only what was not sent yet. When all were sent: all of them, to copy again */
  mail:()=>`Competition: ${L.items[L.cur]?.name||''}\n\n`+(un.length?un:pv).map((i,n)=>entry(n+1+'.',i,true).replace(/\*\*/g,'')).join('\n\n')};
}
