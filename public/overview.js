const cover=document.querySelector('header');
const art=document.querySelector('.art');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
for(let i=0;i<28;i++){
  const spark=document.createElement('span');
  const t=i/27;
  spark.style.cssText='left:'+(54+Math.random()*42)+'%;top:'+(6+88*t)+'%;animation-delay:-'+(7*Math.random())+'s;animation-duration:'+(4+4*Math.random())+'s';
  art.append(spark);
}
cover.addEventListener('pointermove',e=>{
  if(motion.matches||e.pointerType!=='mouse')return;
  art.style.translate=((e.clientX/innerWidth-.5)*18)+'px '+((e.clientY/innerHeight-.5)*12)+'px';
});
cover.addEventListener('pointerleave',()=>art.style.translate='0 0');
new IntersectionObserver(([entry])=>cover.classList.toggle('paused',!entry.isIntersecting)).observe(cover);
function reveal(){
 const section=document.getElementById(location.hash.slice(1));
 if(section?.tagName==='DETAILS')section.open=true;
}
addEventListener('hashchange',reveal);
reveal();