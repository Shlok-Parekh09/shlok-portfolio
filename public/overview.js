const $=selector=>document.querySelector(selector);
const sound=$('#sound');
const track=new Audio('/orbit/space.mp3');
track.loop=true;
track.volume=.12;
let enabled=true;
let context;
function startMusic(){
  if(!enabled||document.hidden)return;
  if(track.volume>.13){
    if(!window.AudioContext)return;
    if(!context){
      context=new AudioContext();
      const gain=context.createGain();
      gain.gain.value=.12;
      context.createMediaElementSource(track).connect(gain).connect(context.destination);
    }
    context.resume().catch(()=>{});
  }
  track.play().catch(()=>{});
}
function label(){
  sound.querySelector('span').textContent=track.paused?'Sound off':'Sound on';
  sound.setAttribute('aria-pressed',String(!track.paused));
}
track.onplaying=track.onpause=label;
sound.onclick=()=>{
  enabled=track.paused;
  if(enabled)startMusic();else track.pause();
};
function unlock(event){
  if(!sound.contains(event.target)&&track.paused)startMusic();
}
addEventListener('pointerdown',unlock);
addEventListener('keydown',unlock);
document.addEventListener('visibilitychange',()=>document.hidden?track.pause():startMusic());
addEventListener('pagehide',()=>track.pause());
addEventListener('pageshow',startMusic);

const motion=matchMedia('(prefers-reduced-motion: reduce)');
const stars=$('#stars'),hud=$('aside span');
const stops=[...document.querySelectorAll('[data-sector]')];
const markers=stops.map(()=>$('.route').appendChild(document.createElement('b')));
let lastStop;
let seed=54;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const dots=Array.from({length:650},()=>[random(),random(),random()]);
function surface(canvas){
  const scale=Math.min(2,devicePixelRatio);
  canvas.width=canvas.clientWidth*scale;
  canvas.height=canvas.clientHeight*scale;
  const ctx=canvas.getContext('2d');
  ctx.scale(scale,scale);
  return ctx;
}
let sky;
const belt=$('#skills');
const messages={
  Mars:'CodeGuard checks AI suggestions locally before connected tools run them.',
  Jupiter:'SynPhi checks media on your device. Further down are my live projects and competition photos.',
  Saturn:'Open RIPRA’s simulation to see the measured slopes and the reconstructed wavefront side by side.',
  Uranus:'The verifier compares course listings with university websites. You can explore its source below.',
  Neptune:'Select any certificate to see the original at full size. The arrow keys move between certificates.'
};
const radio=$('#radio');
let timeout;
const bodies=document.querySelectorAll('.planet');
const visibleBodies=new IntersectionObserver(entries=>{
  for(const e of entries)e.target.classList.toggle('nearby',e.isIntersecting);
});
bodies.forEach((globe,index)=>{
  const sector=globe.closest('[data-sector]').dataset.sector;
  const probe=new Image();
  probe.src='/orbit/probe-'+index+'.webp';
  probe.alt='';
  probe.className='probe';
  probe.style.animationDelay=(-index*3-2)+'s';
  globe.append(probe);
  visibleBodies.observe(globe);
  const control=document.createElement('button');
  control.className='transmit';
  control.textContent='Receive signal';
  control.setAttribute('aria-label','Receive transmission from '+sector);
  control.onclick=()=>{
    clearTimeout(timeout);
    radio.hidden=false;
    radio.textContent=sector+' / '+messages[sector];
    timeout=setTimeout(()=>radio.hidden=true,5500);
  };
  globe.parentElement.querySelector('small').append(control);
});
const imageViewer=$('#preview');
for(const link of document.querySelectorAll('.capture')){
  link.onclick=event=>{
    if(event.ctrlKey||event.metaKey||!imageViewer.showModal)return;
    event.preventDefault();
    const img=imageViewer.querySelector('img');
    img.src=link.href;
    img.alt=link.querySelector('img').alt;
    imageViewer.showModal();
  };
}
imageViewer.onclick=()=>imageViewer.close();
for(const button of document.querySelectorAll('.views button')){
  button.onclick=()=>{
    const figure=button.closest('figure');
    const link=figure.querySelector('.capture');
    const caption=button.dataset.caption || (button.dataset.file.includes('dashboard')?'SynPhi · Upload and media selection':'Speech analysis · Model verdict and spectrogram');
    link.href='/orbit/'+button.dataset.file;
    link.querySelector('img').src=link.href;
    link.querySelector('img').alt=caption;
    figure.querySelector('figcaption').textContent=caption;
    for(const item of figure.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===button));
  };
}
// Keep the sky moving between scroll events without redrawing the star field.
const ambient=$('#ambient');
const rockImage=i=>'/orbit/rock-'+(i%3)+'.webp';
const driftTimers=new Map();
function drift(kind,delay){
  const timer=setTimeout(()=>{
    if(document.hidden||motion.matches)return;
    const comet=kind==='comet';
    const body=document.createElement(comet?'span':'img');
    body.className=kind;
    if(!comet)body.src=rockImage(Math.floor(Math.random()*3));
    const size=comet?120+Math.random()*150:45+Math.random()*85;
    const leftward=comet||Math.random()<.5;
    const dx=leftward?-1:1;
    const dy=comet ? .32+Math.random()*.19:Math.random()*.36-.18;
    const distance=innerWidth+2*size;
    const startY=comet?Math.random()*innerHeight*.36:innerHeight*(.13+.74*Math.random());
    const angle=comet?-Math.atan(dy)*180/Math.PI:Math.random()*360;
    body.style.width=size+'px';
    body.style.left=(leftward?innerWidth+size:-size)+'px';
    body.style.top=startY+'px';
    ambient.append(body);
    const peak=comet ? .84:.42;
    const flight=body.animate([0,.14,.83,1].map(t=>({
      offset:t,
      transform:'translate3d('+distance*t*dx+'px,'+distance*t*dy+'px,0) rotate('+(angle+(comet?0:75*t))+'deg)',
      opacity:t===0||t===1?0:peak
    })),{duration:comet?1700+Math.random()*1100:26000+Math.random()*15000});
    flight.onfinish=()=>{
      body.remove();
      if(!motion.matches&&!document.hidden)drift(kind,comet?13000+Math.random()*18000:1800+Math.random()*5500);
    };
  },delay);
  driftTimers.set(kind,timer);
}
function resetSky(){
  driftTimers.forEach(id=>clearTimeout(id));
  ambient.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
  ambient.replaceChildren();
  if(motion.matches||document.hidden)return;
  drift('asteroid',300);
  drift('comet',4200);
}
document.addEventListener('visibilitychange',resetSky);
motion.addEventListener('change',resetSky);
resetSky();
const rocks=Array.from({length:18},(_,i)=>{
  const node=document.createElement('span');
  node.className='particle';
  node.style.cssText='--size:'+(random()*48+9)+'px;--y:'+random()*94+'%;--x:'+(i%2?random()*5:73+random()*25)+'%';
  node.style.backgroundImage='url('+rockImage(i)+')';
  belt.prepend(node);
  return node;
});
function resize(){
  sky=surface(stars);
  schedule();
}
let frame=0,mouse=0;
function render(){
  frame=0;
  const w=stars.clientWidth,h=stars.clientHeight;
  const y=scrollY/h;
  sky.clearRect(0,0,w,h);
  for(const [x,t,z] of dots){
    sky.fillStyle='rgba(210,231,255,'+(.22+.72*z)+')';
    const size=.5+z*z*1.55;
    sky.fillRect(x*w+mouse*z*14,((t+y*z*.21)%1+1)%1*h,size,size);
  }
  if(!motion.matches){
    const offset=belt.getBoundingClientRect().top;
    if(Math.abs(offset)<belt.offsetHeight+h)rocks.forEach((rock,i)=>{
      rock.style.transform='translateY('+(-offset*(.06+.05*(i%4)))+'px) rotate('+(offset*.09+i*32)+'deg)';
    });

  }
  let current=stops[0];
  for(const stop of stops){
    const top=stop.getBoundingClientRect().top;
    if(top<h*.56)current=stop;
    const globe=stop.querySelector('.planet');
    if(globe&&!motion.matches)globe.style.transform='translateY('+Math.round(-top*(w > 820 ? (globe.closest('.planet-rise') ? .045 : .17) : 0))+'px) rotate('+(-14+mouse*3)+'deg)';
  }
  if(lastStop!==current){
    lastStop=current;
    hud.textContent=current.dataset.sector;
    markers.forEach((dot,index)=>dot.classList.toggle('here',stops[index]===current));
    document.querySelectorAll('nav div a').forEach(link=>{
      const target=$(link.hash);
      link.classList.toggle('active',current.contains(target)||(['Saturn','Uranus','Jupiter'].includes(current.dataset.sector)&&link.hash==='#projects'));
    });
  }
}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
addEventListener('resize',resize);
addEventListener('scroll',schedule,{passive:true});
addEventListener('pointermove',e=>{
  if(!motion.matches&&e.pointerType==='mouse'){mouse=e.clientX/innerWidth-.5;schedule()}
});
new ResizeObserver(schedule).observe($('main'));
resize();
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
  const verify=viewer.querySelector('.verify');
  verify.hidden=!card.dataset.verify;
  if(card.dataset.verify)verify.href=card.dataset.verify;
  else verify.removeAttribute('href');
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

const menu=$('#menu');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',event=>{if(menu.getAttribute("aria-expanded")==="true"&&event.target!==menu&&event.isTrusted)setMenu(false)});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
});
