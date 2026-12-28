/* Preserve the original diamond, including its animated light children. */
(function(){
 window.installPortfolioScene=function(app){
  document.body.dataset.diamondModel='original';
  // Recolor the actual authored terrain material, preserving its mesh and camera.
  document.body.dataset.terrain='snowy-himalayas';
  const terrain=app.root.findByName('MAP');
  const terrainRenderers=terrain?.findComponents('render')||[];
  const diamond=app.root.findByName('DiamondV4');
  const diamondRenderers=diamond?.findComponents('render')||[];
  // The accessible HTML archive replaces all legacy card meshes and texture baking.
  const oldCards=app.root.findByName('cardsgroup');
  if(oldCards)oldCards.enabled=false;
  const styledTerrain=new WeakSet();
  const gridColors={uGridCore:[.72,.87,1],uGridGlowA:[.16,.43,.72],uGridGlowB:[.32,.63,.9],uGridNodeCol:[.60,.80,1]};
  function styleTerrain(){
   for(const render of terrainRenderers)for(const instance of render.meshInstances){
    const material=instance.material;if(!material)continue;
    if(styledTerrain.has(material))continue;
    for(const key in gridColors)material.setParameter(key,gridColors[key]);
    const chunks=material.getShaderChunks(pc.SHADERLANGUAGE_GLSL);
    const chunk=chunks.get('diffusePS')||pc.shaderChunks.diffusePS;
    if(chunk.includes('alpineLuma')){styledTerrain.add(material);continue;}
    chunks.set('diffusePS',chunk.replace(/}\s*$/,`
     float alpineLuma=dot(dAlbedo,vec3(.2126,.7152,.0722));
     float vegetation=smoothstep(.01,.12,dAlbedo.g-max(dAlbedo.r,dAlbedo.b));
     float snow=clamp(smoothstep(.06,.60,alpineLuma)+vegetation*.42,0.,1.);
     dAlbedo=mix(vec3(.22,.27,.34),vec3(.88,.93,1.),snow);
    }`));
    material.update();
    styledTerrain.add(material);
   }
  }
  const yellow=app.root.findByName('Chipcard');if(yellow)yellow.enabled=false;
  const zero=app.root.findByName('card0');if(zero)zero.enabled=false;
  let progress=0;
  EventBus.on('scroll:progress',p=>{if(!window.__sceneWarmup)progress=p;});
  app.on('update',()=>{
   if(progress<.287)styleTerrain();
   // Keep the authored diamond intro, but show only the robot in the skills chapter.
   for(const r of diamondRenderers){if(r._portfolioEnabled===undefined)r._portfolioEnabled=r.enabled;const enabled=progress>=.198&&progress<.273?false:r._portfolioEnabled;if(r.enabled!==enabled)r.enabled=enabled;}
  });
  // The room's monitor now expands directly into the certificate archive.
 };
})();
