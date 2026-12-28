import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {display} from './hall-display.js';

const entries=[
  ['e-Raksha Hackathon 2026','January 2026','Top 20 National Finalist','Reached the Top 20 National Finals at the e-Raksha Hackathon 2026 Grand Finale held at IIT Delhi (Jan 16–18, 2026). Built CyberRaksha (SynPhi), an offline-first, edge-based multimodal deepfake detection architecture designed to verify video, image, and audio authenticity in real time.'],
  ['DSCI BFSI FinSec','May 2026','Top 10 Finalist (10th Place)','Secured 10th place out of 24 finalists at the DSCI BFSI FinSec Hackathon Finals held at The Westin Mumbai Powai Lake, competing as a ThreatOps Analyst under the handle Lazarus. Investigated endpoint compromise chains and obfuscated PowerShell payloads using SentinelOne EDR - scoring 5,060 points with 51 flags captured and 0 hints taken in 2h 37m.'],
  ["VJTI Cognition NEXT'26 AI Hackathon",'October 2026','2nd Place',"Secured 1st Runner-Up (₹13,000 prize) for Problem Statement 3 at the Cognition NEXT'26 AI Hackathon hosted at VJTI Mumbai (Oct 23–24, 2026), competing as Team Code Titans alongside Yug Shah. Built CodeGuard, a real-time pre-execution safety layer and application-layer Intrusion Prevention System (IPS) designed to inspect and secure LLM-generated code before execution."],
  ['APEX CTF','2026','4th Place','Led my team to 4th place in the APEX CTF team rankings. We competed as h4c3k875, finishing among the top four teams on the leaderboard.']
];
function ease(a,b,p){
  const t=T.MathUtils.clamp((p-a)/(b-a),0,1);
  return t*t*(3-2*t);
}
function box(parent,x,y,z,w,h,d,material){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function floorHatch(scene){
  const frame=new T.Group();
  scene.add(frame);frame.position.set(0,-24.076,-10.31);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
  const c=canvas.getContext('2d');
  const steel=c.createLinearGradient(0,0,512,128);
  ['#515965','#939ca5','#697580','#555e69','#818a92','#424954']
    .forEach((color,i)=>steel.addColorStop(i/5,color));
  c.fillStyle=steel;c.fillRect(0,0,512,1024);
  for(let j=0;j<6200;j++){
    c.fillStyle=j%2?'#ffffff0c':'#00000012';
    c.fillRect(Math.random()*640-128,Math.random()*1024,128*Math.random(),1);
  }
  const shade=c.createRadialGradient(256,120,20,256,170,845);
  shade.addColorStop(0,'#fff5dd38');shade.addColorStop(1,'#10131c80');
  c.fillStyle=shade;c.fillRect(0,0,512,1024);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const titanium=new T.MeshStandardMaterial({map:texture,roughness:.43,metalness:.38});
  const trim=new T.MeshStandardMaterial({color:0x383635,metalness:.42});
  const panel=new T.MeshStandardMaterial({color:0x252528,roughness:.56});
  const recess=new T.MeshStandardMaterial({color:0x09090b});
  const strip=new T.MeshBasicMaterial({color:0xffdb94});
  const brass=new T.MeshStandardMaterial({color:0xe3ae62,metalness:.39,roughness:.28});
  // The opaque end wall stays behind the floor port throughout the approach.
  box(frame,0,2,-.14,11,4,.2,recess);
  for(let i=-5;i<=5;i++){
    const x=i*.91;
    box(frame,x,2,0,.902,4,.08,panel);
    box(frame,x,.074,.045,.908,.148,.05,trim);
    box(frame,x,1.31,.04,.91,.009,.01,recess);
    box(frame,x,.437,.043,.68,.365,.01,recess);
    for(let j=0;j<10;j++)box(frame,x,.277+j*.035,.055,.67,.015,.025,trim);
  }
  const rim=new T.Group();
  rim.position.set(0,.035,1.76);rim.rotation.x=-Math.PI/2;frame.add(rim);
  for(const side of [-1,1]){
    box(rim,side*.76,0,0,.12,1.86,.07,trim);
    box(rim,0,side*.87,0,1.4,.12,.07,trim);
    for(const end of [-1,1]){
      box(rim,side*.751,end*.66,.037,.014,.32,.006,strip);
      box(rim,side*.58,end*.86,.037,.25,.014,.006,strip);
    }
  }
  const hinge=new T.Group();hinge.position.set(-.7,0,0);rim.add(hinge);
  box(hinge,.7,0,0,1.4,1.62,.06,titanium);
  for(const side of [-1,1]){
    box(hinge,.7,side*.683,.032,1.4,.018,.005,trim);
    box(hinge,.035,side*.49,.046,.114,.21,.046,trim);
    for(let i=0;i<6;i++)box(hinge,.56,side*(.36+.042*i),.032,.68,.014,.006,recess);
  }
  box(hinge,1.2,0,.031,.16,.45,.008,recess);
  for(const y of [-.156,.156])box(hinge,1.2,y,.051,.036,.036,.04,brass);
  box(hinge,1.2,0,.078,.04,.35,.03,brass);
  return {frame,hinge,texture};
}
export function createHall(owner){
  const {app,ui,roomHost}=owner;
  const view=app.root.findByName('Camera');
  const label=view.findByName('TextSatellite:text satellite');
  const wall=new pc.Entity('Rack backing');
  wall.addComponent('render',{type:'box'});
  const black=new pc.StandardMaterial();
  black.useLighting=false;black.diffuse.set(.004,.004,.005);black.update();
  wall.render.material=black;
  wall.enabled=false;
  wall.setLocalScale(.05,5,16);
  app.root.findByName('sceneDatacenter').addChild(wall);
  wall.setPosition(-3.42,-21,-2);
  const root=document.createElement('section');
  root.className='sp-hall';root.hidden=true;root.setAttribute('aria-label','Achievements');
  const description=document.createElement('h2');
  description.style.cssText='position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden';
  root.append(description);ui.append(root);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.02,80);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:!matchMedia("(pointer:coarse)").matches});
  renderer.localClippingEnabled=true;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1,Math.sqrt(2600000/(innerWidth*innerHeight))));
  root.prepend(renderer.domElement);
  scene.add(new T.HemisphereLight(0xfff4db,0x88766b,1.75));
  const lamp=new T.PointLight(0xffd79c,9,6);scene.add(lamp);
  const door=floorHatch(scene);
  // Share the rack sightlines with the transparent hall renderer so the
  // permanent end wall stays behind the cabinets during both camera turns.
  const mask=new T.MeshBasicMaterial({colorWrite:false});
  for(const side of [-1,1])for(const z of [2.212,-1.874,-5.808]){
    box(scene,side*2.58,-22.96,z,1.16,2.23,1.82,mask).renderOrder=-1;
  }
  let progress=0,disposed=false,last=-1,dirty=true;
  const centers=[.288,.298,.308,.318];
  const bays=[2.212,-1.874,-5.808,-5.808];
  const metal=new T.MeshStandardMaterial({color:0x4a4741,metalness:.54,roughness:.31});
  const edge=new T.MeshStandardMaterial({color:0xe4af5b,emissive:0x714200});
  const trays=entries.map((entry,i)=>{
    const screen=display(entry,i,()=>{dirty=true;});
    const bay=new T.Group(),drawer=new T.Group(),pivot=new T.Group();
    scene.add(bay);bay.position.set(-1.976,-23.43,bays[i]);bay.rotation.y=Math.PI/2;
    bay.add(drawer);drawer.add(pivot);pivot.add(screen.group);
    box(bay,0,0,0,.57,.094,.02,new T.MeshBasicMaterial({color:0x030303}));
    const rails=[-1,1].map(side=>box(bay,side*.265,-.014,0,.019,.035,1,metal));
    box(drawer,0,-.013,0,.55,.069,.04,metal);
    box(drawer,0,0,.024,.43,.005,.006,edge);
    pivot.position.set(0,.056,-.31);
    return {bay,drawer,pivot,rails,screen};
  });
  new GLTFLoader().load('/files/assets/295657347/1/ComputeTrayJOINED.glb',g=>{
    if(disposed){release(g.scene);return;}
    const tray=g.scene;
    tray.scale.multiplyScalar(8.5);
    tray.position.set(0,-.008,-.465);
    const slot=new T.Plane(new T.Vector3(1,0,0),1.973);
    tray.traverse(o=>{if(o.isMesh){
      o.material.clippingPlanes=[slot];
      o.material.color.setHex(0x96866e);o.material.metalness=.47;o.material.roughness=.38;
    }});
    trays.forEach(({drawer})=>drawer.add(tray.clone()));
    // Compile with the rack clipping planes and actually upload each LCD before arrival.
    renderer.compileAsync(scene,camera).then(async()=>{
      for(const {screen} of trays){
        if(disposed||!root.hidden)return;
        renderer.initTexture(screen.group.children[1].material.map);
        await new Promise(requestAnimationFrame);
      }
      if(disposed||!root.hidden)return;
      camera.position.set(0,-22.86,2.212);
      camera.rotation.set(0,Math.PI/2,0);
      renderer.render(scene,camera);
      dirty=true;
    });
    dirty=true;
  });
  function resize(){
    parked=-1;app.renderNextFrame=true;camera.aspect=innerWidth/innerHeight;renderer.setSize(innerWidth,innerHeight,false);
    trays.forEach(({screen})=>screen.resize(camera.aspect));dirty=true;
  }
  // Camera holds between rail movements. Preserve the underlying canvas during a
  // hold and keep updating the transparent tray independently.
  let parked=-1;
  function update(p){
    wall.enabled=p>=.278&&p<.338;
    if(label)label.render.enabled=p<.268;
    dirty=dirty||progress!==p;progress=p;
    root.hidden=p<.278||p>=.338;
    if(root.hidden){last=-1;roomHost.style.clipPath='';}
    const stop=p>=.288&&p<=.291?0:p>=.295&&p<=.301?1:p>=.305&&p<=.319?2:-1;
    const reuse=stop>=0&&stop===parked;
    parked=stop;
    if(reuse)render();
    return reuse;
  }
  function render(){
    if(root.hidden||disposed)return;
    const p=progress;
    const turn=ease(.278,.286,p)*(1-ease(.320,.326,p));
    const straight=ease(.320,.326,p);
    const reveal=ease(.328,.333,p);
    const tilt=ease(.322,.328,p);
    const drop=ease(.332,.338,p);
    const z=4-1.788*ease(.278,.288,p)-4.086*ease(.291,.295,p)-3.934*ease(.301,.305,p)
      -2.742*ease(.319,.328,p);
    const y=-23+.14*turn+.47*straight-1.55*drop;
    const yaw=90*turn;
    view.setPosition(0,y,z);view.setEulerAngles(-90*tilt,yaw,0);
    if(!dirty)return;
    dirty=false;
    camera.position.set(0,y,z);camera.rotation.set(-tilt*Math.PI/2,yaw*Math.PI/180,0,'YXZ');
    const baseFov=1/view.camera.projectionMatrix.data[5];
    // Frame the full hatch before lowering the camera.
    const doorFov=Math.max(.72,.61/camera.aspect);
    camera.fov=2*Math.atan(T.MathUtils.lerp(baseFov,doorFov,straight))*180/Math.PI;
    camera.updateProjectionMatrix();
    lamp.position.set(-turn*.5,y+.7,z-.7);lamp.intensity=9-5*tilt;
    const vf=2*Math.tan(camera.fov*Math.PI/360);
    trays.forEach(({bay,drawer,pivot,rails,screen},i)=>{
      const delta=Math.abs(p-centers[i]);
      const extension=1-ease(.0028,.00495,delta);
      const open=1-ease(.00175,.0028,delta);
      bay.visible=extension>0;
      if(!bay.visible)return;
      if(last!==i&&extension>.12){
        last=i;description.textContent=entries[i].join(' · ');
      }
      drawer.position.z=.89*extension;
      for(const rail of rails){rail.scale.z=drawer.position.z;rail.position.z=drawer.position.z/2;}
      for(const part of drawer.children)if(part.isGroup&&part!==pivot)part.visible=extension>.02;
      pivot.visible=open>.001;
      pivot.rotation.x=-Math.PI/2*(1-open);
      const size=screen.group.children[1].scale;
      const factor=Math.min(vf*1.31*.74/size.y,vf*1.31*camera.aspect*.82/size.x);
      screen.group.scale.setScalar(factor*(.24+.76*open));
      screen.group.position.y=size.y*screen.group.scale.y/2;
      pivot.position.y=.056+open*(.514-size.y*factor/2);
    });
    door.hinge.rotation.y=-reveal*Math.PI*.54;
    if(p>=.328){
      const distance=Math.max(.001,y+24.041);
      const unit=innerHeight/(distance*vf);
      const x=Math.max(0,innerWidth/2-.704*unit);
      const top=Math.max(0,innerHeight/2-.814*unit);
      roomHost.style.clipPath='inset('+top+'px '+x+'px)';
      roomHost.style.opacity='1';
    }else roomHost.style.clipPath='';
    renderer.render(scene,camera);
  }
  function release(group){
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  }
  resize();window.addEventListener('resize',resize);app.on('prerender',render);
  return {update,dispose(){
    disposed=true;window.removeEventListener('resize',resize);app.off('prerender',render);
    wall.destroy();black.destroy();if(label)label.render.enabled=true;
    release(scene);door.texture.dispose();trays.forEach(s=>s.screen.dispose());
    renderer.dispose();root.remove();
  }};
}
