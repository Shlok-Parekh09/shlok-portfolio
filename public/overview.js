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

const gallery=document.querySelector('#certificates');
const viewer=gallery.querySelector('dialog');
const cards=Array.from(gallery.querySelectorAll('.certificate'));
const [closeButton,previousButton,nextButton]=viewer.querySelectorAll('button');
let current=0;
function preview(index){
  current=(index+cards.length)%cards.length;
  const card=cards[current];
  const image=viewer.querySelector('img');
  const title=card.querySelector('h3').textContent;
  viewer.querySelector('h3').textContent=title;
  image.alt=title+' certificate';
  image.src=card.querySelector('img').src;
  viewer.querySelector('a').href=card.href;
  viewer.querySelector('span').textContent=(current+1)+' / '+cards.length;
  if(!viewer.open)viewer.showModal();
}
cards.forEach((card,index)=>card.addEventListener('click',event=>{
  if(!viewer.showModal||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  preview(index);
}));
previousButton.onclick=()=>preview(current-1);
nextButton.onclick=()=>preview(current+1);
closeButton.onclick=()=>viewer.close();
viewer.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft')preview(current-1);
  if(event.key==='ArrowRight')preview(current+1);
});
viewer.addEventListener('click',event=>{
  if(event.target!==viewer)return;
  const rect=viewer.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)viewer.close();
});
