(function(){
 window.installRecruiterTour=function(owner){
  // Read the intro before the authored .16–.20 diamond flight, never mid-flight.
  const stops=[.158,...owner.content.skills.map((_,i)=>.216+i*.052/owner.content.skills.length),.288,.298,.308,.318,.347,
   ...owner.content.projects.map((_,i)=>.385+i*.14/Math.max(1,owner.content.projects.length-1)),
   ...owner.content.certificates.map((_,i)=>.59+i*.11/Math.max(1,owner.content.certificates.length-1)),.75];
  const nav=document.createElement('nav');nav.hidden=true;nav.className='recruiter-tour';nav.setAttribute('aria-label','Automatic recruiter tour');
  const button=document.createElement('button');button.type='button';nav.append(button);document.body.append(nav);
  const scroll=owner.app.root.findComponents('script').map(component=>component.scrollManager).find(Boolean);
  // Accelerate camera travel and effects; keep content chapters at reading pace.
  const bands=[
   {end:.14,speed:.075},{end:.158,speed:.018},
   {end:.214,speed:.075},{end:.268,speed:.018},
   {end:.338,speed:.015},{end:.385,speed:.075},{end:.525,speed:.018},
   {end:.59,speed:.075},{end:.704,speed:.018},
   {end:.75,speed:.075}
  ];
  let previousEnd=0;
  const travelSeconds=bands.reduce((total,band)=>{const duration=(band.end-previousEnd)/band.speed;previousEnd=band.end;return total+duration;},0);
  const readingPause=Math.max(0,(60-4.3-travelSeconds)/Math.max(1,stops.length-1));
  let running=false,finished=false,index=0,wait=1.9,intro=0,started=false;
  function label(){button.textContent=finished?'Replay slideshow':running?'Pause slideshow':'Resume slideshow';button.setAttribute('aria-pressed',String(running));}
  function start(){started=true;running=true;finished=false;index=0;intro=0;wait=1.9;nav.hidden=false;owner.room?.blurLaptop();label();}
  owner.listen(window,'experienceStart',()=>{if(window.__recruiterTourRequested)start();});
  button.onclick=()=>{if(finished){start();return;}running=!running;label();};
  function pauseOnInput(event){if(started&&!nav.contains(event.target)){running=false;label();}}
  owner.listen(window,'wheel',pauseOnInput,{passive:true});
  owner.listen(window,'touchstart',pauseOnInput,{passive:true});
  owner.listen(window,'keydown',event=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Escape'].includes(event.key))pauseOnInput(event);});
  function update(delta){
   if(!running||document.hidden||owner.laptopFocused||owner.dialog.open)return;
   const dt=Math.min(delta,.05);
   if(wait>0){wait-=dt;return;}
   if(intro<1){intro=Math.min(1,intro+dt/2.4);if(scroll)scroll._introT=scroll._introTarget=intro;EventBus.emit('scroll:intro',intro);if(intro===1&&scroll){scroll._introDone=true;scroll._gate='open';}return;}
   if(scroll){scroll._gate='open';scroll._idleTime=0;scroll._snapped=true;}
   const target=stops[index],current=owner.progress;
   if(current>=.268&&target>=.273&&!owner.room){owner.loadRoom?.();return;}
   let value=current,remaining=dt;
   // Consume boundary crossings precisely so a fast effect never speeds up text.
   while(remaining>0&&value<target){
    const band=bands.find(item=>value<item.end-1e-9)||bands[bands.length-1];
    const end=Math.min(target,band.end),duration=(end-value)/band.speed;
    if(duration<=remaining){value=end;remaining-=duration;}else{value+=remaining*band.speed;remaining=0;}
   }
   if(value>target)value=Math.max(target,value-dt*.018);
   EventBus.emit('scroll:setProgress',value);
   if(Math.abs(value-target)<.00001){
    if(index===stops.length-1){running=false;finished=true;window.__recruiterTourRequested=false;label();}
    else{index++;wait=readingPause;}
   }
  }
  owner.app.on('update',update);
  owner.cleanups.push(()=>{owner.app.off('update',update);nav.remove();});
  label();
 };
})();
