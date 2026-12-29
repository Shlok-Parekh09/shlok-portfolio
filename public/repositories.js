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
      link.dataset.language=repo.language||'Other';
      link.href='https://github.com/Shlok-Parekh09/'+encodeURIComponent(repo.name);
      link.append(element('small',repo.language||'Other'),element('h3',repo.name));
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

// Count authored public commits, not pushes or repository updates.
(()=>{
  const panel=document.querySelector('#activity'),grid=panel.querySelector('#calendar');
  const total=panel.querySelector('#commit-total'),daily=panel.querySelector('#daily');
  const day=86400000;
  const iso=t=>new Date(t).toISOString().slice(0,10);
  let year=new Date().getUTCFullYear(),last=0,loading=false;
  const years=panel.querySelector('#years');
  for(let y=year;y>=2024;y--){
    const button=document.createElement('button');
    button.textContent=y;
    button.onclick=()=>{if(year!==y){year=y;last=0;refresh()}};
    years.append(button);
  }
  function draw({days,checked},stale=false){
    const dates=Object.keys(days);
    const counts=Object.values(days),peak=Math.max(...counts);
    const labelFor=date=>new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
    const sum=counts.reduce((a,b)=>a+b,0),active=counts.filter(Boolean).length;
    total.textContent=sum+(sum===1?' commit on ':' commits on ')+active+(active===1?' day in ':' days in ')+year+
      (peak?' · Peak of '+peak+' on '+labelFor(dates[counts.indexOf(peak)]):'')+(stale?' · Saved '+iso(checked):'');
    grid.replaceChildren();
    for(const date of dates){
      const n=days[date],btn=document.createElement('button');
      const label=new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})+' · '+n+(n===1?' commit':' commits');
      if(date===dates[0])btn.style.gridRowStart=(new Date(date).getUTCDay()+6)%7+1;
      btn.tabIndex=-1;
      btn.title=label;
      btn.onpointerenter=()=>{daily.textContent=label};
      btn.onpointerleave=()=>{daily.textContent=grid.querySelector('[aria-pressed=true]')?.title||label};
      btn.setAttribute('aria-label',label);
      btn.setAttribute('aria-pressed','false');
      btn.dataset.level=n>=10?4:n>=5?3:n>=2?2:n?1:0;
      btn.onkeydown=e=>{
        const step={ArrowDown:1,ArrowUp:-1,ArrowLeft:-7,ArrowRight:7}[e.key];
        if(!step)return;
        e.preventDefault();
        const next=grid.querySelectorAll('button')[dates.indexOf(date)+step];
        if(next){next.click();next.focus()}
      };
      btn.onclick=()=>{
        const old=grid.querySelector('[aria-pressed=true]');
        if(old){old.tabIndex=-1;old.setAttribute('aria-pressed','false')}
        btn.tabIndex=0;
        btn.setAttribute('aria-pressed','true');
        daily.textContent=label;
      };
      grid.append(btn);
    }
    grid.querySelector('button:last-child').click();
    for(const [i,date] of dates.entries()){
      if(!date.endsWith('-01'))continue;
      const label=document.createElement('span');
      label.textContent=labelFor(date).split(' ').pop();
      const week=Math.floor((i+(new Date(dates[0]).getUTCDay()+6)%7)/7);
      label.style.left='calc(5px + '+week+' * var(--pitch))';
      grid.append(label);
    }
    grid.parentElement.scrollLeft=grid.scrollWidth;
  }
  async function refresh(){
    const now=Date.now();
    if(loading||document.hidden||last&&iso(last)===iso(now)&&now-last<86400000)return;
    const key='sp-commits-'+year;
    loading=true;
    for(const button of years.children){
      button.disabled=true;
      button.setAttribute('aria-pressed',String(Number(button.textContent)===year));
    }
    let saved;
    try{
      try{saved=JSON.parse(localStorage.getItem(key))}catch{}
      if(saved&&iso(saved.checked)===iso(now)&&now-saved.checked<86400000){
        draw(saved);last=saved.checked;return;
      }
      if(!saved && year===2026){
        try{
          const snapshot=await fetch('/orbit/commits-2026.json');
          if(snapshot.ok)saved=await snapshot.json();
        }catch{}
      }
      if(saved?.days)draw(saved,true);
      const start=Date.UTC(year,0,1),end=Math.min(now,Date.UTC(year+1,0,1)-1);
      const days=Object.fromEntries(Array.from({length:Math.floor((end-start)/day)+1},(_,i)=>[iso(start+i*day),0]));
      const query='author:Shlok-Parekh09 author-date:'+iso(start)+'T00:00:00Z..'+iso(end)+'T23:59:59Z';
      const seen=new Set();
      for(let page=1;page<=10;page++){
        const res=await fetch('https://api.github.com/search/commits?q='+encodeURIComponent(query)+'&per_page=100&page='+page,{signal:AbortSignal.timeout(12000)});
        if(!res.ok)throw Error();
        const data=await res.json();
        if(data.incomplete_results||data.total_count>1000)throw Error();
        for(const item of data.items){
          const date=iso(item.commit.author.date);
          if(date in days&&!seen.has(item.sha))days[date]++;
          seen.add(item.sha);
        }
        if(page*100>=data.total_count)break;
      }
      last=now;
      const result={days,checked:now};
      draw(result);
      try{localStorage.setItem(key,JSON.stringify(result))}catch{}
    }catch{
      if(saved?.days)draw(saved,true);
      else {grid.replaceChildren();daily.textContent='';total.textContent='Activity unavailable. View my profile on GitHub.';}
    }finally{loading=false;for(const button of years.children)button.disabled=false}
  }
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    refresh();
    setInterval(refresh,900000);
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('online',refresh);
  },{rootMargin:'700px'});
  observer.observe(panel);
})();
