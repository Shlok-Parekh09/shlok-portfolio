(()=>{
  const root=document.querySelector('#repositories');
  const list=root.querySelector('ul'),query=root.querySelector('input'),filters=root.querySelector('.filters');
  const status=root.querySelector('#repo-status');
  const key='sp.public-repos.v1';
  const day=86400000;
  let items=[],filter='All',label='',busy=false,checked=0;
  function element(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;
    return el;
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
