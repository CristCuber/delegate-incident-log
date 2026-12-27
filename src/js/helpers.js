const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* a row to swipe: back to where it was, then only as far as needed to show b */
const swipeTo=(e,x,b)=>{e.scrollLeft=x;if(!b||e.scrollWidth<=e.clientWidth)return;const p=e.getBoundingClientRect(),q=b.getBoundingClientRect(),g=40;
  if(q.left<p.left+g)e.scrollLeft-=p.left+g-q.left;else if(q.right>p.right-g)e.scrollLeft+=q.right-p.right+g};
