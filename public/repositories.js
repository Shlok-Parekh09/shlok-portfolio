(()=>{
  const root=document.querySelector('#repositories');
  const list=root.querySelector('ul'),query=root.querySelector('input'),filters=root.querySelector('.filters');
  const status=root.querySelector('#repo-status');
  const key='sp.public-repos.v2';
  const day=86400000;
  let items=[],filter='All',label='',busy=false,checked=0;
  function element(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;
    return el;
  }
  function extractSummaryFromReadme(md,repoName){
    if(!md)return '';
    const cleaned=md
      .replace(/```[\s\S]*?```/g,' ')
      .replace(/<!--[\s\S]*?-->/g,' ')
      .replace(/<[^>]+>/g,' ');
    const lines=cleaned.split(/\r?\n/);
    const paragraph=[];
    const normName=repoName.toLowerCase().replace(/[-_]+/g,' ');
    for(const raw of lines){
      const line=raw.trim();
      if(!line){
        if(paragraph.length)break;
        continue;
      }
      if(/^(#{1,6}\s|[-*_]{3,}$|!\[|\[!\[|>|\|)/.test(line))continue;
      if(/^[-*+]\s+\[.*\]\(#/.test(line))continue;
      const text=line
        .replace(/^[-*+]\s+/,'')
        .replace(/!\[[^\]]*\]\([^)]*\)/g,'')
        .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
        .replace(/[`*_~]+/g,'')
        .replace(/\s+/g,' ')
        .trim();
      if(!text||text.length<20)continue;
      if(text.toLowerCase()===normName)continue;
      paragraph.push(text);
      if(paragraph.join(' ').length>=180)break;
    }
    const joined=paragraph.join(' ').replace(/\s+/g,' ').trim();
    if(!joined)return '';
    if(joined.length<=220)return joined;
    const cut=joined.slice(0,217);
    const sentenceEnd=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('! '),cut.lastIndexOf('? '));
    if(sentenceEnd>80)return cut.slice(0,sentenceEnd+1);
    const wordEnd=cut.lastIndexOf(' ');
    return (wordEnd>80?cut.slice(0,wordEnd):cut).trim()+'…';
  }
  async function fetchReadmeDescription(repoName){
    const rawUrl='https://raw.githubusercontent.com/Shlok-Parekh09/'+encodeURIComponent(repoName)+'/HEAD/README.md';
    try{
      const res=await fetch(rawUrl,{signal:AbortSignal.timeout(8000)});
      if(res.ok){
        const summary=extractSummaryFromReadme(await res.text(),repoName);
        if(summary)return summary;
      }
    }catch{}
    try{
      const apiUrl='https://api.github.com/repos/Shlok-Parekh09/'+encodeURIComponent(repoName)+'/readme';
      const res=await fetch(apiUrl,{headers:{Accept:'application/vnd.github.raw+json'},signal:AbortSignal.timeout(8000)});
      if(res.ok){
        const summary=extractSummaryFromReadme(await res.text(),repoName);
        if(summary)return summary;
      }
    }catch{}
    return '';
  }
  async function loadFallbackDescriptions(){
    const map=new Map();
    try{
      const saved=await (await fetch('/orbit/repositories.json')).json();
      if(Array.isArray(saved)){
        for(const r of saved)if(r.name&&r.description)map.set(r.name,r.description);
      }
    }catch{}
    return map;
  }
  function render(){
    const term=query.value.trim().toLowerCase();
    const matches=items.filter(r=>(filter==='All'||(r.language||'Other')===filter)&&
      [r.name,r.description,r.language].join(' ').toLowerCase().includes(term));
    status.textContent=matches.length+' of '+items.length+' repositories · '+label;
    list.replaceChildren();
    for(const repo of matches){
      const li=element('li',''),link=element('a','');
      link.href='https://github.com/Shlok-Parekh09/'+encodeURIComponent(repo.name);
      link.append(element('small',repo.language||'Other'),element('h3',repo.name+' ↗'));
      if(repo.description)link.append(element('p',repo.description));
      link.append(element('time','Updated '+new Date(repo.updated_at).toLocaleDateString('en-GB',{dateStyle:'medium'})));
      li.append(link);
      list.append(li);
    }
    if(!matches.length) list.append(element('li','No matches. Try a different name or language.'));
  }
  function show(rows,message){
    items=rows;
    label=message;
    const choices=['All',...new Set(rows.map(r=>r.language||'Other'))];
    if(!choices.includes(filter))filter='All';
    filters.replaceChildren();
    for(const choice of choices){
      const btn=element('button',choice);
      btn.setAttribute('aria-pressed',String(filter===choice));
      btn.onclick=()=>{
        filter=choice;
        for(const b of filters.children)b.setAttribute('aria-pressed',String(b===btn));
        render();
      };
      filters.append(btn);
    }
    render();
  }
  query.addEventListener('input',render);
  const stamp=t=>'Checked '+new Date(t).toLocaleDateString('en-GB',{dateStyle:'medium'});
  async function refresh(){
    if(busy||Date.now()-checked<day||document.hidden)return;
    busy=true;
    try{
      const rows=[];
      for(let page=1;;page++){
        const res=await fetch('https://api.github.com/users/Shlok-Parekh09/repos?sort=updated&per_page=100&page='+page,{signal:AbortSignal.timeout(10000)});
        if(!res.ok)throw Error('GitHub unavailable');
        const batch=await res.json();
        for(const {name,description,language,updated_at} of batch)rows.push({name,description,language,updated_at});
        if(batch.length<100)break;
      }
      const missing=rows.filter(r=>!r.description||!r.description.trim());
      if(missing.length){
        const fallback=await loadFallbackDescriptions();
        await Promise.allSettled(missing.map(async repo=>{
          const readmeSummary=await fetchReadmeDescription(repo.name);
          repo.description=readmeSummary||fallback.get(repo.name)||null;
        }));
      }
      checked=Date.now();
      show(rows,stamp(checked));
      try{localStorage.setItem(key,JSON.stringify({checked,rows}))}catch{}
    }catch{
      label='Offline copy · GitHub unavailable';
      render();
    }finally{busy=false}
  }
  async function start(){
    try{
      const cache=JSON.parse(localStorage.getItem(key));
      if(cache&&Array.isArray(cache.rows)){
        checked=cache.checked;
        show(cache.rows,stamp(checked));
      }
    }catch{}
    if(!checked){
      try{show(await (await fetch('/orbit/repositories.json')).json(),'Saved copy')}catch{}
    }
    refresh();
    setInterval(refresh,60000*15);
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('online',refresh);
  }
  start();
})();
