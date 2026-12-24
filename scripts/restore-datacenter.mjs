import {readFileSync,writeFileSync} from 'node:fs';
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const scene=read('public/2509662.json'),config=read('public/config.json');
const source=read('original-export/2509662.json'),assets=read('original-export/config.json').assets;
const referenced=new Set();
function collect(value){
  if(value&&typeof value==='object')Object.values(value).forEach(collect);
  else if(assets[value]&&!referenced.has(String(value))){
    referenced.add(String(value));collect(assets[value].data);
  }
}
function restore(id){
  const entity=source.entities[id];
  scene.entities[id]=structuredClone(entity);
  if(['TitleRack','Racktxt','TitleChip','Chiptxt','text','GDX-JOIN2 - FIXtop2','shadowPOD','ComputeTrayJOINED','processor'].includes(entity.name))
    scene.entities[id].enabled=false;
  if(entity.name==='GDX-3PODS-F2') delete scene.entities[id].components.script;
  collect(entity.components);
  entity.children.forEach(restore);
}
const root=Object.values(source.entities).find(o=>o.name==='sceneDatacenter');
root.children.forEach(restore);
for(const id of referenced){
  if(config.assets[id]&&assets[id].preload)config.assets[id].preload=true;
}
writeFileSync('public/2509662.json',JSON.stringify(scene));
writeFileSync('public/config.json',JSON.stringify(config));
