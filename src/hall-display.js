import * as T from 'three';

// Each LCD is part of its own rack. The glass, housing and support travel together.
export function display(entry,i,redraw){
  const group=new T.Group();
  const panel=document.createElement('canvas');
  const c=panel.getContext('2d');
  const texture=new T.CanvasTexture(panel);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const body=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x302d29,metalness:.6}));
  const glass=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture,fog:false}));
  glass.position.z=.066;
  group.add(body,glass);
  const photo=i===1?document.createElement('canvas'):new Image();
  let ready=false;
  let portrait=false;
  function paint(){
    const [title,date,rank,story]=entry;
    const w=panel.width=portrait?820:1560,h=panel.height=portrait?1350:840;
    const x=portrait?44:740,y=portrait?601:190;
    const wash=c.createLinearGradient(0,0,w,h);
    wash.addColorStop(0,'#27231d');wash.addColorStop(.63,'#101112');wash.addColorStop(1,'#08090b');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    c.fillStyle='#f7cf89';c.font='500 24px monospace';
    c.fillText('0'+(i+1)+'  /  04     ACHIEVEMENTS',48,64);
    c.textAlign='right';c.fillText(date.toUpperCase(),w-48,64);c.textAlign='left';
    for(let j=0;j<4;j++){
      const part=(w-120)/4;
      c.fillStyle=j===i?'#ffd393':'#584930';c.fillRect(48+j*(part+12),99,part,4);
    }
    if(ready){
      const sw=photo.width,sh=photo.height;
      const areaH=portrait?390:626;
      const areaW=portrait?724:638;
      const k=Math.min(areaW/sw,areaH/sh);
      const px=48+(areaW-sw*k)/2,py=(portrait?124:148)+(areaH-sh*k)/2;
      c.drawImage(photo,px,py,sw*k,sh*k);
      if(i===1){
        c.strokeStyle='#ffe2a0';c.lineWidth=4;
        c.strokeRect(px+6,py+239*k,sw*k-12,34*k);
      }
    }
    c.fillStyle='#fffaf1';c.font='bold 54px Arial';c.fillText(title,x,y,w-x-44);
    c.font='bold 48px Arial';c.fillStyle='#ffcf83';c.fillText(rank,x,y+66,w-x-44);
    const baseline=y+135;
    c.fillStyle='#e1ded8';
    for(let size=36;size>=23;size--){
      c.font=size+'px Arial';
      const lines=[''];
      for(const word of story.split(' ')){
        const next=(lines.at(-1)+' '+word).trim();
        if(c.measureText(next).width>w-x-44)lines.push(word);
        else lines[lines.length-1]=next;
      }
      const leading=size*1.35;
      if(baseline+(lines.length-1)*leading>h-48)continue;
      lines.forEach((line,j)=>c.fillText(line,x,baseline+j*leading));
      break;
    }
    texture.needsUpdate=true;
  }
  photo.onload=()=>{ready=true;paint();redraw();};
  if(i===3){
    photo.src='/portfolio/room/apex-ctf-team-rankings.jpg';
  }else if(i===1){
    // Only the leaderboard's rank, player, score and name columns ship to the browser.
    fetch('/portfolio/room/leaderboard.bin').then(r=>r.arrayBuffer()).then(bytes=>{
      const rgb=new Uint8Array(bytes);
      photo.width=365;photo.height=375;
      const context=photo.getContext('2d'),image=context.createImageData(365,375);
      for(let j=0,k=0;j<rgb.length;j+=3,k+=4){
        image.data[k]=rgb[j];image.data[k+1]=rgb[j+1];image.data[k+2]=rgb[j+2];image.data[k+3]=255;
      }
      context.putImageData(image,0,0);photo.onload?.();
    });
  }else photo.src='/portfolio/room/'+(i===0?'iit':'vjti')+'.png';
  function resize(aspect){
    portrait=aspect<.98;
    const width=portrait?Math.min(1.18,aspect*1.86):2.12;
    const height=width*(portrait?1350/820:840/1560);
    body.scale.set(width+.085,height+.085,.13);
    glass.scale.set(width,height,1);
    paint();
  }
  return {group,resize,dispose(){photo.onload=null;texture.dispose();}};
}
