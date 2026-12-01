interface TopicLink {
  id:string;
  title:string;
  href:string;
  kind:string;
  keywords:string;
}
interface Link {
  title:string;
  href:string;
  kind:string;
  keywords?:string;
  icon?:string;
}
interface WorkspaceState {
  bookmarks:string[];
  resumeRoute?:string;
  lastSkill?:string;
  interviews:Record<string,{recall?:{due:number}}>;
}
type Theme='light'|'dark';
type Options={
  topics:TopicLink[];
  esc:(value:unknown)=>string;
  icon:(name:string,size?:number)=>string;
  getState:()=>WorkspaceState;
  save:()=>void;
  render:()=>void;
  passed:(id:string)=>boolean;
  links?:Link[];
  log?:()=>string;
  today?:()=>string;
};

const destinations: Link[]=[
  {title:'Skill map',href:'#skills',kind:'Workspace',keywords:'disciplines roles competencies',icon:'network'},
  {title:'Coding curriculum',href:'#roadmap',kind:'Workspace',keywords:'python SQL R curriculum',icon:'code'},
  {title:'Python Starter',href:'#starter',kind:'Workspace',keywords:'beginner foundation',icon:'book'},
  {title:'Reference library',href:'#library',kind:'Workspace',keywords:'cheat sheet syntax formula glossary calculator',icon:'library'},
  {title:'My progress',href:'#progress',kind:'Workspace',keywords:'graph mastery time',icon:'chart'},
  {title:'Retrieval review',href:'#review',kind:'Workspace',keywords:'recall spaced practice due',icon:'review'},
  {title:'Saved topics',href:'#saved',kind:'Workspace',keywords:'bookmark',icon:'bookmark'},
  {title:'Portfolio',href:'#projects',kind:'Workspace',keywords:'projects capstone',icon:'folder'},
  {title:'CV coverage',href:'#audit',kind:'Workspace',keywords:'resume skills mapping',icon:'target'},
  {title:'Progress & backups',href:'#settings',kind:'Workspace',keywords:'backup export import restore progress',icon:'download'},
];

function searchText(value:string) {
  return value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

function findLinks(links: Link[], query: string) {
  const words=searchText(query).split(' ').filter(Boolean);
  if(!words.length)return links.slice(0,6);
  return links
    .map(link=>{
      const title=searchText(link.title);
      const content=title+' '+searchText((link.keywords??'')+' '+link.kind);
      if(!words.every(word=>content.includes(word)))return {link,rank:-1};
      const rank=words.reduce((score,word)=>score+(title.startsWith(word)?8:title.includes(word)?4:1),0);
      return {link,rank};
    })
    .filter(result=>result.rank>=0)
    .sort((a,b)=>b.rank-a.rank)
    .slice(0,9)
    .map(result=>result.link);
}

const themeKey='dataforge-theme';
const motionKey='dataforge-motion';
const media=window.matchMedia('(prefers-color-scheme: dark)');
let preference:Theme|undefined;
let reduceMotion=false;
try {
  const value=localStorage.getItem(themeKey);
  if (value==='dark'||value==='light') preference=value;
  reduceMotion=localStorage.getItem(motionKey)==='reduce';
} catch {/* The OS preference is available when storage is restricted. */}
const theme=()=>preference??(media.matches?'dark':'light');
function applyTheme(){
  document.documentElement.dataset.theme=theme();
  document.documentElement.style.colorScheme=theme();
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content',theme()==='dark'?'#141413':'#f7f6f3');
}

export function createWorkspace({topics,esc,icon,getState,save,render,passed,links=[],log=()=>'',today=()=>''}:Options) {
  const byId=new Map(topics.map(topic=>[topic.id,topic]));
  const commandIndex=[...destinations,...links,...topics];
  const isMac = /Mac|iPad|iPhone/.test(navigator.userAgent);
  const shortcut=isMac?'⌘ K':'Ctrl K';
  applyTheme();
  function applyMotion(){document.documentElement.toggleAttribute('data-reduced-motion',reduceMotion);}
  applyMotion();
  function motionControl(){
    return `<label class="motion-control"><input id="reduce-motion" type="checkbox" ${reduceMotion?'checked':''}>
      <span><strong>Reduce motion</strong><small>Turn off background and interface animations.</small></span></label>`;
  }

  const dialog=document.createElement('dialog');
  dialog.className='command-dialog';
  dialog.id='study-command';
  dialog.setAttribute('aria-labelledby','search-title');
  dialog.innerHTML=`<div class="command-shell">
    <h2 id="search-title" class="sr-only">Search Data Forge</h2>
    <div class="command-top">${icon('search',20)}<input id="command-input" type="search" autocomplete="off" placeholder="Search topics, tools or pages…" aria-label="Search topics, tools or pages" aria-controls="command-results"><button type="button" class="command-close" aria-label="Close search">${icon('close',19)}</button></div>
    <ul id="command-results" class="command-results" aria-label="Search results"></ul><p class="sr-only" id="command-status" aria-live="polite"></p>
    <div class="command-hints"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Open</span><span><kbd>Esc</kbd> Close</span></div></div>`;
  document.body.append(dialog);
  const input=dialog.querySelector<HTMLInputElement>('input')!;
  const results=dialog.querySelector<HTMLUListElement>('#command-results')!;
  const status=dialog.querySelector<HTMLParagraphElement>('#command-status')!;
  let current:Link[]=[];
  let active=0;
  let opener:HTMLElement|null=null;
  let navigating=false;

  function select(index:number) {
    active=Math.max(0,Math.min(index,current.length-1));
    const links=[...results.querySelectorAll<HTMLAnchorElement>('a')];
    links.forEach((link,i)=>link.classList.toggle('active',i===active));
    links[active]?.scrollIntoView({block:'nearest'});
  }
  function search() {
    current=findLinks(commandIndex,input.value);
    results.innerHTML=current.map((match,index)=>`<li><a href="${esc(match.href)}" data-command-index="${index}" class="${index===0?'active':''}"><i>${icon(match.icon??'book',17)}</i><span><strong>${esc(match.title)}</strong><small>${esc(match.kind)}</small></span>${icon('arrow',15)}</a></li>`).join('')
      || '<li class="command-empty">No matching topics or pages.</li>';
    status.textContent=current.length+' results.';
    active=0;
  }
  function open() {
    if(dialog.open)return;
    opener=document.activeElement instanceof HTMLElement?document.activeElement:null;
    navigating=false;
    input.value='';
    search();
    dialog.showModal();
    input.focus();
  }
  function choose(link:Link) {
    navigating=true;
    dialog.close();
    if(location.hash===link.href) document.querySelector<HTMLElement>('#main')?.focus({preventScroll:true});
    else {
      window.addEventListener('hashchange',()=>document.querySelector<HTMLElement>('#main')?.focus({preventScroll:true}),{once:true});
      location.hash=link.href;
    }
  }
  input.addEventListener('input',search);
  dialog.addEventListener('close',()=>{if(!navigating&&opener?.isConnected)opener.focus({preventScroll:true});});
  dialog.querySelector<HTMLButtonElement>('.command-close')!.onclick=()=>dialog.close();
  results.addEventListener('click',event=>{
    if(!(event.target instanceof Element))return;
    const element=event.target.closest<HTMLAnchorElement>('[data-command-index]');
    if(!element)return;
    const link=current[Number(element.dataset.commandIndex)];
    if(link){event.preventDefault();choose(link);}
  });
  dialog.addEventListener('input',event=>{
    if(event.target!==input)return;
    results.scrollTop=0;
  });
  dialog.addEventListener('keydown',event=>{
    if(event.target!==input||!current.length)return;
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      select(active+(event.key==='ArrowDown'?1:-1));
    }
    if(event.key==='Enter'){
      event.preventDefault();
      choose(current[active]);
    }
  });
  window.addEventListener('keydown',event=>{
    if((event.metaKey||event.ctrlKey)&&!event.altKey&&event.key.toLowerCase()==='k'){
      event.preventDefault();
      if(dialog.open)dialog.close();else open();
    }
  });

  function themeLabel(){return theme()==='dark'?'Light mode':'Dark mode';}
  function updateThemeToggle(){
    const toggle=document.querySelector<HTMLButtonElement>('#theme-toggle');
    if(toggle){
      toggle.innerHTML=icon(theme()==='dark'?'sun':'moon',18);
      toggle.title=themeLabel();
      toggle.setAttribute('aria-label',themeLabel());
    }
  }
  media.addEventListener('change',()=>{if(!preference){applyTheme();updateThemeToggle();}});

  function toolbar() {
    return `<button class="global-search" id="open-search" type="button" aria-label="Search Data Forge" aria-haspopup="dialog">${icon('search',17)} <span>Search</span><kbd>${shortcut}</kbd></button>
      <button class="global-utility" id="theme-toggle" type="button" aria-label="${themeLabel()}" title="${themeLabel()}">${icon(theme()==='dark'?'sun':'moon',18)}</button>`;
  }
  function remember(route:string[]) {
    if(!['chapter','skill','interview'].includes(route[0])||!byId.has(route[1]))return;
    const raw='#'+route.join('/');
    if(raw.length>150||!/^#[a-z]+\/[a-z0-9-]+(?:\/[a-z0-9-]+){0,3}$/.test(raw))return;
    const state=getState();
    if(state.resumeRoute!==raw){state.resumeRoute=raw;save();}
  }
  function bookmarkButton(id:string){
    const saved=getState().bookmarks.includes(id);
    return `<button type="button" class="btn bookmark-toggle" data-bookmark="${esc(id)}" aria-pressed="${saved}">${icon('bookmark',17)} <span>${saved?'Saved':'Save topic'}</span></button>`;
  }
  function savedView(){
    const saved=getState().bookmarks.map(id=>byId.get(id)).filter((topic):topic is TopicLink=>!!topic);
    return `<div class="page-head premium-title"><div><h1>Saved topics</h1><p>Keep the chapters and modules you want to revisit within reach.</p></div><a href="#skills" class="btn secondary">Explore skill map ${icon('arrow',16)}</a></div>
      ${saved.length?`<section class="saved-grid">${saved.map(topic=>`<article class="panel saved-topic"><a href="${esc(topic.href)}"><div class="saved-kind">${icon(topic.kind==='Coding chapter'?'code':'book',16)} ${esc(topic.kind)}</div><h2>${esc(topic.title)}</h2><span>${passed(topic.id)?'Both exams passed':'Open topic'} ${icon('arrow',15)}</span></a>${bookmarkButton(topic.id)}</article>`).join('')}</section>`:
       `<section class="panel saved-empty"><span>${icon('bookmark',27)}</span><h2>Your reading list is empty</h2><p>Select Save topic on a chapter or module to add it here.</p><a class="btn primary" href="#skills">Browse skills ${icon('arrow',16)}</a></section>`}`;
  }
  function overview(){
    const state=getState();
    const path=state.resumeRoute;
    const recent=(path&&/^#(?:chapter|skill|interview)\//.test(path)?byId.get(path.split('/')[1]):undefined)??byId.get(state.lastSkill??'');
    const resume=recent?(path&&path.split('/')[1]===recent.id?path:recent.href):'#starter';
    const done=topics.filter(topic=>passed(topic.id)).length;
    const due=topics.filter(topic=>(state.interviews[topic.id]?.recall?.due??Infinity)<=Date.now()).length;
    const savedCount=state.bookmarks.filter(id=>byId.has(id)).length;
    const dateLine=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
    const actions=[
      ['trophy','Interview Arena','Knowledge, live tests, mock loops','#arena'],
      ['network','Skill map','6 disciplines, 29 modules','#skills'],
      ['review','Retrieval review',due?due+' due now':'Nothing due','#review'],
      ['library','Reference library','Sheets, glossary, calculators','#library'],
    ];
    return `<div class="home">
      <header class="home-head"><p class="home-date">${dateLine}</p><h1>Learning workspace</h1>
        <p>Lessons, browser labs and two exams per topic for data analytics, FP&amp;A, PMO, automation and engineering work</p></header>
      <div class="home-grid">
        <div class="home-col">
        <section class="home-resume" aria-labelledby="resume-title">
          <span class="home-kicker">${recent?'Continue where you stopped':'Start here'}</span>
          <h2 id="resume-title">${esc(recent?.title??'Python fundamentals')}</h2>
          <p>${esc(recent?.kind??'Python Starter')}${recent?'':' · five short chapters before the core curriculum'}</p>
          <a href="${esc(resume)}" class="btn primary">${recent?'Resume':'Begin'} ${icon('arrow',17)}</a>
        </section>
        ${log()}
        </div>
        <div class="home-col">
        <a class="home-mastery" href="#progress" aria-label="${done} of ${topics.length} topics with both exams passed. View progress">
          <span class="home-kicker">Topic mastery</span>
          <strong>${done}<small>/${topics.length}</small></strong>
          <span class="mastery-track" style="--done:${done/topics.length*100}%"><i></i></span>
          <span class="home-mastery-note">Topics with both exams passed ${icon('arrow',15)}</span>
        </a>
        ${today()}
        <nav class="home-links" aria-label="Shortcuts">${actions.map(([glyph,title,sub,href])=>`<a href="${href}"><span class="home-link-icon">${icon(glyph,18)}</span><span><strong>${title}</strong><small>${sub}</small></span>${icon('chevron',16)}</a>`).join('')}
          <button type="button" class="home-keys" data-shortcuts>${icon('keyboard',16)} Keyboard shortcuts <kbd>?</kbd></button></nav>
        </div>
      </div>
    </div>`;
  }
  function bind(){
    document.querySelector<HTMLButtonElement>('#open-search')?.addEventListener('click',open);
    document.querySelector<HTMLButtonElement>('#theme-toggle')?.addEventListener('click',()=>{
      preference=theme()==='dark'?'light':'dark';
      try{localStorage.setItem(themeKey,preference);}catch{/* The current view still updates. */}
      applyTheme();updateThemeToggle();
    });
    const motionToggle=document.querySelector<HTMLInputElement>('#reduce-motion');
    motionToggle?.addEventListener('change',()=>{
      reduceMotion=motionToggle.checked;
      try{localStorage.setItem(motionKey,reduceMotion?'reduce':'system');}catch{/* The current view still updates. */}
      applyMotion();
    });
    for(const button of document.querySelectorAll<HTMLButtonElement>('[data-bookmark]')){
      button.onclick=()=>{
        const id=button.dataset.bookmark??'';
        if(!byId.has(id))return;
        const state=getState();
        const current=state.bookmarks.includes(id);
        state.bookmarks=current?state.bookmarks.filter(value=>value!==id):[id,...state.bookmarks];
        save();
        if(location.hash==='#saved'){
          render();document.querySelector<HTMLElement>('.premium-title h1')?.focus({preventScroll:true});return;
        }
        button.setAttribute('aria-pressed',String(!current));
        const label=button.querySelector('span');
        if(label)label.textContent=current?'Save topic':'Saved';
      };
    }
  }
  return {toolbar,remember,bookmarkButton,savedView,overview,motionControl,bind};
}
