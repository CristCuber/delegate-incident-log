/* After the report is sent: the competition moves to the Closed group of the list. Photos can go at the same time; the rest stays */
const picN=c=>canPic?new Set(every(c).flatMap(i=>i.pics)).size:0;
const setEnd=(c,v,pics)=>{const cur=L.cur,was=[[c,L.items[c]],...(pics?every(c).filter(i=>i.pics.length).map(i=>[i.id,L.items[i.id]]):[])];
  for(const[i,o]of was)put(i,i===c?{...o,done:v}:{...o,pics:[]});
  const next=comps().find(([,o])=>!o.done);if(!v)L.cur=c;else if(c===cur&&next)L.cur=next[0];
  if(L.cur!==cur||L.items[d.id]?.comp===c){if(d.id){d=blank();fill()}}flt='all';commit();counts(true);cp.close();
  toast(tr(v?'ed1':'ed2',was[0][1].name),()=>{for(const[i,o]of was)if(L.items[i])put(i,o);L.cur=cur;commit();counts(true)})};
