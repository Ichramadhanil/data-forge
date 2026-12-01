import {beginnerA} from './beginner-a.js';
import {beginnerB} from './beginner-b.js';
import {beginnerC} from './beginner-c.js';
import {chaptersA} from './curriculum-a.js';
import {chaptersB} from './curriculum-b.js';
import {chaptersC} from './curriculum-c.js';
import {projects,datasets,asCSV,asSQL} from './projects.js';
import {createForgeWorkspace} from './forge-workspace.js';
import {createInterviewUI} from './interview-ui.js';
import {modules} from './forge-library.js';
import {createPracticeLibrary,practiceActivities} from './practice.js';
import {auditView} from './coverage-audit.js';
import {masteryChart,focusChart} from './skill-atlas.js';
import {icon} from '../src/icons.ts';
import {createWorkspace} from '../src/workspace.ts';
import {forgeLog,dailyTarget,bindForgeLog,installShortcuts,enhanceReading,logActivity,pips} from '../src/studio.ts';
import {createReferenceLibrary} from './reference-library.js';
import {createArena} from './arena.js';
import {createCloud} from '../src/cloud.ts';
import '@fontsource-variable/manrope';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/jetbrains-mono';
import {sqlTransfer} from './sql-transfer.js';
import {pythonPracticeCheck} from './python-transfer.js';
import {rTransfer} from './r-transfer.js';
import {interviewStatus,newInterview} from './interviews.js';
import {emptyState,isPassed,readyForExam,ASSESSMENT_REVISION,archiveOlderExamDrafts,makeSequence,validateImport} from './core.js';
const chapters=[...chaptersA,...chaptersB,...chaptersC].sort((a,b)=>a.order-b.order);
const starterChapters = [...beginnerA, ...beginnerB, ...beginnerC];
const allChapters = [...starterChapters, ...chapters];
const starterIndex = chapter => starterChapters.indexOf(chapter);
const isStarter = chapter => starterIndex(chapter) >= 0;
const chapterLabel = chapter => isStarter(chapter)
  ? 'Starter ' + (starterIndex(chapter) + 1) : 'Chapter ' + chapter.order;
const sequence=makeSequence(chapters,projects),KEY='dataforge-progress-v1';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,storageError='',recoveryRaw='',recoverySaved=true;
try{const raw=localStorage.getItem(KEY);if(raw){try{state=validateImport(JSON.parse(raw));}catch{recoveryRaw=raw;state=emptyState();try{localStorage.setItem(KEY+'-recovery-'+Date.now(),raw);storageError='Your previous progress could not be read. A recovery copy is saved in this browser. Use Export to download it.';}catch{recoverySaved=false;storageError='Your previous progress could not be read and is protected from overwriting. Export a backup before continuing.';}}}else state=emptyState();}catch{state=emptyState();storageError='Browser storage is unavailable. Export your progress regularly.';}
archiveOlderExamDrafts(state);
let cloud=null;
let route=[],busy=false,request=0,activeJob=null,workers={},clockSeconds=50*60,timerRunning=false;
const today=()=>new Date().toLocaleDateString('en-CA');
function save(){if(!recoverySaved)return;cloud?.queue();try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storageError='Browser storage is full or unavailable. Export your progress now.';toast(storageError);}}
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').classList.remove('show'),4500);}
function download(name,text,type='text/plain'){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
const labels = {
  Fondasi: 'Foundations', Statistik: 'Statistics', Karier: 'Career',
  Pemula: 'Beginner', Menengah: 'Intermediate', Lanjut: 'Advanced',
  Dasar: 'Foundation', Tantangan: 'Stretch',
};
const displayLabel = value => labels[value] ?? value;
const difficultyLabel = value => value === 'Menengah' ? 'Applied' : displayLabel(value);
const badge=(text,type='')=>`<span class="badge ${type}">${esc(text)}</span>`;
const practice=createPracticeLibrary({
  activities:practiceActivities(allChapters,modules,{chapterLabel,difficultyLabel,displayLabel}),
  esc,icon,getState:()=>state,
});
function nextStudyTab(chapter) {
  if (state.exams[chapter.id]?.active || readyForExam(state, chapter)) return 'exam';
  const readAll = chapter.lessons.every((_, index) => state.read[chapter.id + '-' + index]);
  return readAll ? 'labs' : 'material';
}

const topicMap=new Map([...allChapters,...modules].map(topic=>[topic.id,topic]));
const learningTopics=[
  ...modules.map(unit=>({id:unit.id,title:unit.title,href:`#skill/${unit.id}/learn`,kind:'Technical module',keywords:unit.skills.join(' ')})),
  ...allChapters.map(chapter=>({id:chapter.id,title:chapter.title,href:`#chapter/${chapter.id}/material`,kind:'Coding chapter',keywords:`${displayLabel(chapter.track)} ${chapter.summary}`})),
];
const library=createReferenceLibrary({esc,icon,toast:text=>toast(text)});
const arena=createArena({esc,icon,getState:()=>state,save,render:()=>render(),toast:text=>toast(text),download:(...a)=>download(...a),logActivity:()=>logActivity(state),titleOf:id=>topicMap.get(id)?.title??id});
const workspace=createWorkspace({topics:learningTopics,esc,icon,getState:()=>state,save,render,
  passed:id=>interviewStatus(state,topicMap.get(id)).passed,links:[...arena.topics,...library.topics],log:()=>forgeLog(state,esc),today:()=>dailyTarget(state),
});
installShortcuts(icon);
cloud=createCloud({getState:()=>state,validate:validateImport,esc,icon,toast:text=>toast(text),render:()=>render(),
  applyState:next=>{state=next;archiveOlderExamDrafts(state);try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}
    const active=document.activeElement;if(!(active&&(active.matches('input,textarea,select')||active.closest('.cm-editor'))))render();}});
let destroyEditor=null;

const interviews = createInterviewUI({esc,icon,badge,save,render,toast,download,topics:[...allChapters,...modules]});
const forge = createForgeWorkspace({esc,icon,badge,save,render,toast,download,interviews,workspace,chapterLink(id) {
  const chapter = allChapters.find(chapter => chapter.id === id);
  return chapter ? '<a href="#chapter/'+id+'/material">'+esc(chapter.title)+'</a>' : '';
}});
function nav() {
  const current = route[0]==='chapter' ? (isStarter(currentChapter())?'starter':'roadmap')
    : ['skill','track'].includes(route[0])?'skills':route[0]||'home';
  const groups = [
    ['Workspace',[['home','grid','Overview'],['arena','trophy','Interview Arena'],['skills','network','Skill map'],['roadmap','map','Coding curriculum'],['starter','book','Python Starter'],['practice','code','Practice library'],['library','library','Reference library']]],
    ['Progress',[['projects','folder','Portfolio'],['progress','chart','My progress'],['review','review','Retrieval review'],['saved','bookmark','Saved topics'],['audit','target','CV coverage']]],
  ];
  const link=([id,ic,label])=>`<a href="#${id}" class="nav-link ${current===id?'active':''}" ${current===id?'aria-current="page"':''}>${icon(ic)}<span>${label}</span></a>`;
  const links=groups.map(([title,entries])=>`<div class="nav-group"><span class="workspace-label">${title}</span>${entries.map(link).join('')}</div>`).join('');
  const backups=link(['settings','settings','Progress & backups']);
  return `<aside class="sidebar"><a class="brand" href="#home"><span class="brand-mark">${icon('layers',20)}</span><span>data<span class="brand-light">forge</span><small>Technical training</small></span></a>
    <nav class="desktop-navigation" aria-label="Main navigation">${links}</nav>
    <details class="mobile-navigation"><summary>${icon('list',17)} Menu</summary><nav aria-label="Main navigation">${links}<div class="mobile-settings">${backups}</div></nav></details>
    <div class="sidebar-bottom">${backups}</div></aside>`;
}
let previousLocation;
function render() {
  destroyEditor?.();
  destroyEditor=null;
  route = location.hash.slice(1).split('/');
  workspace.remember(route);
  const titles = {home:'Overview',saved:'Saved topics',skills:'Skill map',track:'Skill areas',skill:'Module',starter:'Python Starter',roadmap:'Coding curriculum',practice:'Practice library',projects:'Portfolio',progress:'My progress',guide:'Study guide',settings:'Progress & backups',chapter:'Coding chapter',library:'Reference library',arena:'Interview Arena',audit:'CV coverage',review:'Retrieval review',interview:'Assessments'};
  const views = {saved:()=>workspace.savedView(),starter:starterView,roadmap,chapter:chapterView,practice:practice.view,projects:projectView,progress:progressView,guide,settings,library:()=>library.view(route),arena:()=>arena.view(route),audit:()=>auditView(esc),review:()=>interviews.view(route,state),interview:()=>interviews.view(route,state)};
  const main = Object.hasOwn(views,route[0]) ? views[route[0]]() : forge.view(route,state);
  const routeChanged=previousLocation!==location.hash;
  previousLocation=location.hash;
  $('#app').innerHTML = `${nav()}<div class="workspace"><header class="topbar"><div id="reading-progress" class="reading-progress" hidden></div><div class="topbar-inner"><div class="breadcrumbs"><span class="breadcrumb-root">Workspace</span><span aria-hidden="true">/</span> <strong>${titles[route[0]]||'Overview'}</strong></div><div class="top-actions">${workspace.toolbar()}${cloud?cloud.indicator():''}<button class="timer-btn" id="timer-toggle" aria-label="Start or pause focus timer">${icon('clock',16)} <span id="focus-time">${formatTime(clockSeconds)}</span> <span id="focus-label">${timerRunning?'Pause':'Focus'}</span></button></div></div></header><main id="main" tabindex="-1"${routeChanged?' class="page-enter"':''}>${storageError?`<p class="notice danger">${esc(storageError)}</p>`:''}${main}</main><footer><span>Data Forge</span><span>Press <kbd>?</kbd> for keyboard shortcuts</span></footer></div>`;
  bind();
  practice.bind();
  forge.bind(route,state);
  interviews.bind(route,state);
  workspace.bind();
  library.bind();
  arena.bind(route);
  cloud?.bind();
  bindForgeLog(render);
  enhanceReading(icon,toast);
  const field=$('#code-editor');
  if(field){
    const language=currentLab().language;
    import('../src/code-editor.ts').then(({enhanceEditor})=>{
      if(field.isConnected)destroyEditor=enhanceEditor(field,language,()=>runCode(true));
    }).catch(()=>{
      if(field.isConnected)$('#runtime-status').textContent='Basic editor ready';
    });
  }
}
const formatTime=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
function pageHead(kicker,title,desc,extra=''){return `<div class="page-head"><div>${kicker?`<div class="eyebrow">${kicker}</div>`:''}<h1>${title}</h1><p>${desc}</p></div>${extra}</div>`;}
const phases = [
  {end:4,icon:'code',title:'Python foundations',proof:'Write metric functions that handle duplicates, missing values and empty inputs.'},
  {end:10,icon:'database',title:'SQL analysis',proof:'Reconcile revenue and cohorts with the correct row grain, join cardinality and date boundaries.'},
  {end:14,icon:'chart',title:'Data & visualization',proof:'Build a repeatable cleaning pipeline and dashboard with auditable definitions.'},
  {end:19,icon:'target',title:'Statistics & R',proof:'Report uncertainty and make an experiment decision with explicit assumptions.'},
  {end:24,icon:'network',title:'ML & portfolio',proof:'Compare models with a baseline and document validation, decisions and risks.'},
];
function roadmap() {
  const passed = chapter=>interviewStatus(state,chapter).passed;
  const counts = phases.map((phase,i)=>{
    const from=i===0?0:phases[i-1].end;
    const range=chapters.filter(chapter=>chapter.order>from&&chapter.order<=phase.end);
    return {from,done:range.filter(passed).length,total:range.length};
  });
  const requested = Number(route[1]);
  const next = chapters.find(chapter=>!isPassed(state,chapter.id)) || chapters.at(-1);
  const index = Number.isInteger(requested) && requested>=1 && requested<=phases.length
    ? requested-1 : phases.findIndex(phase=>next.order<=phase.end);
  const phase=phases[index];
  const count=counts[index];
  const items=sequence.filter(item=>item.after>count.from&&item.after<=phase.end);
  const totalPassed=counts.reduce((total,item)=>total+item.done,0);
  const projectCount=items.filter(item=>item.type==='project').length;
  return `<section class="curriculum-hero">
    <div class="curriculum-intro"><h1>Coding curriculum</h1><p>Learn Python, SQL, statistics, R, and machine learning through lessons, labs, and two exams per chapter.</p></div>
    <a class="curriculum-meter" href="#progress" aria-label="View progress. ${totalPassed} of ${chapters.length} core chapters passed.">
      <div class="hero-dial" style="--mastered:${totalPassed/chapters.length*100}%"><div><strong>${totalPassed}</strong><span>of ${chapters.length}</span></div></div>
      <div><strong>Core chapters passed</strong><span>View progress ${icon('arrow',15)}</span></div>
    </a>
  </section>
  <div class="curriculum-layout">
    <aside class="curriculum-rail">${starterCallout()}
      <nav class="curriculum-tracks" aria-label="Coding tracks"><h2>Tracks</h2>
        ${phases.map((item,i)=>`<a href="#roadmap/${i+1}" ${index===i?'aria-current="page"':''}>
          <span class="track-mark">${icon(item.icon,17)}</span><strong>${esc(item.title)}</strong><span class="track-count" aria-label="${counts[i].done} of ${counts[i].total} chapters passed">${counts[i].done}/${counts[i].total}</span>
        </a>`).join('')}
      </nav>
    </aside>
    <section class="track-chapters" aria-labelledby="track-title">
      <header class="track-heading"><h2 id="track-title" tabindex="-1">${esc(phase.title)}</h2>
        <p>${esc(phase.proof)}</p><span class="track-total">${count.total} chapters${projectCount?` · ${projectCount} ${projectCount===1?'project':'projects'}`:''}</span>
      </header>
      <ul class="roadmap-list curriculum-lessons">${items.map(item=>{
        const chapter=topicMap.get(item.id), project=projects.find(entry=>entry.id===item.id);
        const complete=chapter?passed(chapter):projectScore(item.id)>=80;
        const earlier=chapter&&!complete&&isPassed(state,chapter.id);
        const status=complete?(chapter?'Both exams passed':'Rubric passed'):earlier?'Earlier version passed':'';
        return `<li><a href="#${chapter?'chapter/'+chapter.id+'/material':'projects/'+item.id}" class="roadmap-item ${complete?'complete':''} ${chapter?'':'project-item'}">
          <span class="road-number ${complete?'done':''}">${complete?icon('check'):chapter?String(chapter.order).padStart(2,'0'):icon('folder')}</span>
          <div class="road-text"><div class="road-meta">${chapter?badge(displayLabel(chapter.level)):badge('Portfolio project','orange')}${status?badge(status,complete?'green':'outline'):''}</div><h3>${esc(chapter?chapter.title:project.title)}</h3><p>${esc(chapter?chapter.summary:project.subtitle)}</p></div>
          <span class="road-end">${chapter?(r=>pips(r.knowledge!==null&&r.knowledge>=80,r.work.passed))(interviewStatus(state,chapter)):''}<span class="road-arrow">${icon('arrow',18)}</span></span>
        </a></li>`;
      }).join('')}</ul>
    </section>
  </div>`;
}

function starterCallout() {
  const passed=starterChapters.filter(chapter=>interviewStatus(state,chapter).passed).length;
  const status=passed===starterChapters.length?'Starter completed':`${passed}/${starterChapters.length} chapters passed`;
  return `<a class="starter-card" href="#starter">
    <span class="starter-glyph">${icon('book',20)}</span>
    <span><small>${passed===0?'New to Python?':status}</small><strong>Python Starter</strong>${passed===0?`<small>${starterChapters.length} beginner chapters</small>`:''}</span>
    <span class="starter-arrow">${icon('arrow',17)}</span>
  </a>`;
}

function starterView() {
  const firstUnpassed = starterChapters.find(chapter => !isPassed(state, chapter.id));
  const hasStarted = starterChapters.some(chapter =>
    chapter.lessons.some((_, index) => state.read[chapter.id + '-' + index]) ||
    chapter.labs.some(lab => state.labs[lab.id]?.passed || state.code[lab.id]) ||
    state.exams[chapter.id]?.active || state.exams[chapter.id]?.attempts?.length
  );
  const resume = firstUnpassed ?? chapters[0];
  const tab = firstUnpassed ? nextStudyTab(resume) : 'material';
  const buttonLabel = !firstUnpassed ? 'Open Chapter 1' : hasStarted ? 'Continue Python Starter' : 'Start with your first Python line';
  return `${pageHead('Start here','Python Starter','Five short chapters that prepare you for the first data analysis case. Work at your own pace, then begin the coding curriculum.')}
    <section class="panel starter-intro">
      <div><h2>Learn one idea at a time</h2><p>Read the example, predict what it prints, and try a similar task in Practice. Select <strong>Run</strong> to see the output and <strong>Check answer</strong> for feedback. Each checkpoint uses the same techniques as its lessons.</p>
      <div class="actions"><a class="btn primary" href="#chapter/${resume.id}/${tab}">${buttonLabel} ${icon('arrow',16)}</a><a class="btn secondary" href="#roadmap">View core path</a></div></div>
      <div class="starter-code"><span>Your first output</span><pre><code>print(2 + 3)
# Output: 5</code></pre></div>
    </section>
    <div class="roadmap-list" aria-label="Starter chapters">${starterChapters.map((chapter, index) => {
      const passed = isPassed(state, chapter.id);
      return `<a href="#chapter/${chapter.id}/material" class="roadmap-item ${passed?'complete':''}">
        <span class="road-number ${passed?'done':''}">${passed?icon('check'):index+1}</span>
        <div class="road-text"><div class="road-meta">Starter ${index+1} · 3 lessons + practice</div><h3>${esc(chapter.title)}</h3><p>${esc(chapter.summary)}</p></div>
        <div class="road-end"><strong>${passed?'Passed':'Open chapter'}</strong><small>${icon('arrow',17)}</small></div>
      </a>`;
    }).join('')}</div>`;
}

function chapterView() {
  const chapter = currentChapter();
  state.lastChapter = chapter.id;
  save();

  const starter = isStarter(chapter);
  const tab = route[2] || 'material';
  const read = chapter.lessons.filter((_, index) => state.read[chapter.id + '-' + index]).length;
  const labPasses = chapter.labs.filter(lab => state.labs[lab.id]?.passed).length;
  const subtitle = starter ? 'Python Starter · ' + (starterIndex(chapter) + 1) + ' / ' + starterChapters.length
    : 'Chapter ' + String(chapter.order).padStart(2, '0');
  const sections = [['material','Lessons',read+'/'+chapter.lessons.length],['labs','Practice',labPasses+'/'+chapter.labs.length],
    ['exam','Assessments','2'],['notes','Notes','↗']];
  const passed = interviewStatus(state,chapter).passed;
  const notes = `<div class="panel"><h2>Notes & error log</h2><p>Record what you expected, what happened, and how you verified the result.</p><label class="sr-only" for="chapter-note">Chapter notes</label><textarea id="chapter-note" class="notes-area" placeholder="What did I learn? Why did my code fail? How can I verify the fix?">${esc(state.notes[chapter.id]||'')}</textarea><small class="muted">Saved automatically in this browser and included in progress exports.</small></div>`;
  return `<a class="back-link" href="${starter?'#starter':'#roadmap'}">← ${starter?'Python Starter':'Coding curriculum'}</a>
    <div class="chapter-head chapter-intro"><div class="chapter-context"><div class="eyebrow">${subtitle}</div><h1>${esc(chapter.title)}</h1><p>${esc(chapter.summary)}</p>
      <div class="chapter-badges">${badge(displayLabel(chapter.track),'green')}${badge(displayLabel(chapter.level))}
      ${isPassed(state,chapter.id)?badge(passed?'Both exams passed':'Earlier version passed','green'):''}</div></div>
      <div class="chapter-bookmark">${workspace.bookmarkButton(chapter.id)}</div>
    </div>
    ${chapter.id==='c01'&&tab==='material'?`<p class="notice prep-reminder">New to loops or dictionaries? <a href="#starter">Start with the Python basics</a>, then return to this case.</p>`:''}
    <nav class="tabs" aria-label="Chapter sections">${sections.map(([id,title,count])=>`<a class="${tab===id?'selected':''}" ${tab===id?'aria-current="page"':''} href="#chapter/${chapter.id}/${id}">${title}<span>${count}</span></a>`).join('')}</nav>
    ${tab==='labs'?labsView(chapter):tab==='exam'?examView(chapter):tab==='notes'?notes:materialView(chapter)}`;
}
function lessonLinks(chapter, numbers) {
  return numbers.map(number => `<a href="#chapter/${chapter.id}/material/${number}">Lesson ${number}: ${esc(chapter.lessons[number - 1].title)}</a>`).join('');
}

function examCoverage(chapter) {
  const numbers = [...new Set([...chapter.alignment.questions.flat(), ...chapter.alignment.exam])].sort();
  return `<details class="coverage"><summary>Lessons covered by this exam</summary>
    <p>Work through the examples below. The exam uses new data and the same methods.</p>
    <div class="lesson-links">${lessonLinks(chapter, numbers)}</div>
  </details>`;
}

function materialView(c) {
  const firstUnread = c.lessons.findIndex((_, i) => !state.read[c.id + '-' + i]);
  const requested = Number(route[3]);
  const index = requested >= 1 && requested <= c.lessons.length && Number.isInteger(requested)
    ? requested - 1 : Math.max(0, firstUnread);
  const lesson = c.lessons[index];
  const complete = !!state.read[c.id + '-' + index];
  const link = n => '#chapter/' + c.id + '/material/' + (n + 1);
  const practiceLinks = c.labs.map((lab,i) => {
    const numbers = c.alignment.labs[i];
    const ready = Math.max(...numbers) === index + 1;
    return ready ? `<a href="#chapter/${c.id}/labs/${i+1}">${esc(lab.title)} →</a>` : '';
  }).join('');
  return `<div class="lesson-layout">
    <aside class="lesson-side"><nav class="panel sticky lesson-menu" aria-label="Lesson list">
      <div class="eyebrow">3 lessons in this chapter</div>
      ${c.lessons.map((l,i) => `<a href="${link(i)}" ${i === index ? 'aria-current="step"' : ''}><span>${state.read[c.id+'-'+i] ? '✓' : i+1}</span> ${esc(l.title)}</a>`).join('')}
      <details><summary>Chapter objectives & references</summary><ul>${c.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul>${c.resources.map(r => `<a class="resource-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)} ↗</a>`).join('')}</details>
    </nav></aside>
    <article class="lesson-main panel">
      <div class="eyebrow">Lesson ${index + 1} of ${c.lessons.length}</div>
      <h2>${esc(lesson.title)}</h2>
      ${c.id==='b01'&&index===0?`<div class="lesson-links"><strong>Follow along</strong><a href="#chapter/b01/labs/1">Open the Python editor →</a><span>Type the example below and select Run. Check answer is for the lab task after Lesson 2.</span></div>`:''}
      <div class="prose">${lesson.body}</div>
      ${practiceLinks ? `<div class="lesson-links practice-hand-off"><strong>Use the method</strong><p>Predict the result before running a solution. Compare your prediction with the checks.</p>${practiceLinks}</div>` : ''}
      <div class="lesson-action">
        <button class="btn ${complete ? 'secondary' : 'primary'} read-btn" aria-pressed="${complete}" data-lesson="${index}">${icon('check',16)} ${complete ? 'Marked complete' : 'Mark complete'}</button>
        <a class="btn secondary" href="${index < c.lessons.length-1 ? link(index+1) : '#chapter/'+c.id+'/labs'}">${index < c.lessons.length-1 ? 'Next lesson' : 'Start practice'} ${icon('arrow',16)}</a>
      </div>
    </article>
  </div>`;
}
function editor(l,exam=false){const code=exam?state.exams[l.chapterId]?.active?.code:state.code[l.id];return `<div class="code-workspace"><div class="editor-header"><span><span class="chip-dot"></span> ${esc(l.language==='sql'?'query.sql':l.language==='r'?'analysis.R':'solution.py')}</span><span>${esc(l.language.toUpperCase())} · browser runtime</span></div><label class="sr-only" for="code-editor">Code editor ${esc(l.language)}</label><textarea id="code-editor" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" data-lab="${l.id}" data-exam="${exam}" aria-label="Code editor">${esc(code??l.starter)}</textarea><div class="editor-toolbar"><button class="btn primary" id="run-code" ${busy?'disabled':''}>${icon('play',15)} Run</button><button class="btn dark" id="check-code" ${busy?'disabled':''}>${icon('check',16)} Check answer</button>${l.language==='sql'&&!exam?'<button class="btn plain" id="inspect-plan">Inspect plan</button>':''}<button class="btn plain" id="stop-code" ${busy?'':'disabled'}>Stop</button><button class="btn plain" id="reset-code">Reset code</button></div><div class="output-header"><span>Output and test results</span><span id="runtime-status">Runtime loads on demand</span></div><pre id="code-output" class="output" role="status" aria-live="polite">Write code and run it. Use Check answer to grade your work.</pre><div id="query-table"></div></div><p class="runtime-note">Tab: indent · Shift+Tab: previous control · Escape: exit editor · Ctrl+Enter: check answer.<br>Code runs in your browser using Pyodide, SQLite, or WebR. Internet access is needed to load the runtime and packages. Each run starts in a fresh session.</p>`;}
function labFollowUp(chapter,index){
 const lab=chapter.labs[index],record=state.labs[lab.id];
 if(!record?.passed)return '<p>Use Check answer after you compare the output with your prediction.</p>';
 const next=chapter.labs[index+1];
 const lesson=next&&chapter.alignment.labs[index+1].find(number=>!state.read[chapter.id+'-'+(number-1)]);
 const href=lesson?'#chapter/'+chapter.id+'/material/'+lesson:next?'#chapter/'+chapter.id+'/labs/'+(index+2):'#chapter/'+chapter.id+'/exam';
 const action=lesson?'Study the next method':next?'Try the next lab':'Open both assessments';
 const text=record.revision!==ASSESSMENT_REVISION?'An earlier pass is recorded. Run the current checks to refresh it.':
  record.assisted?'You opened the reference. Rebuild the solution from a fresh starter or explain it from memory before moving on.':'Checks passed. Explain which input makes a difference, then continue.';
 return `<p>${text}</p><a class="btn secondary" href="${href}">${action} ${icon('arrow',15)}</a>`;
}
function labsView(chapter){
 const index=labIndexFor(chapter),lab=chapter.labs[index];
 const changed=lab.language==='sql'||!!rTransfer(lab.id)||pythonPracticeCheck(lab.id).variants.length>0;
 const verification=changed?'The grader also changes the supplied inputs. Keep the requested names and calculate from the data.':
  'The grader checks the requested outputs and any boundary conditions in the prompt.';
 const flexible='Any correct approach passes: you get a score for each check, SQL column names and unrequested row order are not graded, and copying the given dataset lines into the editor is fine.';
 return `<nav aria-label="Labs in this chapter" class="lab-selector">${chapter.labs.map((item,i)=>`
  <a class="lab-choice ${i===index?'selected':''}" href="#chapter/${chapter.id}/labs/${i+1}" ${i===index?'aria-current="step"':''}>
    <span>${state.labs[item.id]?.passed?icon('check',16):String(i+1).padStart(2,'0')}</span><div><small>${esc(difficultyLabel(item.difficulty))}${state.labs[item.id]?.best!==undefined?` · best ${state.labs[item.id].best}%`:''}</small>${esc(item.title)}</div>
  </a>`).join('')}</nav>
  <div class="lab-layout">
   <article class="lab-prompt panel">
    ${badge(difficultyLabel(lab.difficulty),'green')}<h2 id="lab-title" tabindex="-1">${esc(lab.title)}</h2><div class="prose">${lab.prompt}</div>
    <details class="related-lessons"><summary>Lessons used in this lab</summary><div class="lesson-links">${lessonLinks(chapter,chapter.alignment.labs[index])}</div></details>
    <details><summary>Dataset and setup</summary><pre>${esc(lab.setup||'No additional setup.')}</pre></details>
    <details><summary>Hint</summary><p>${esc(lab.hint)}</p></details>
    <details id="solution-details"><summary>Explanation and reference solution</summary><p class="muted">Opening the reference marks this lab as assisted.</p><pre>${esc(lab.solution)}</pre><p>${esc(lab.explanation)}</p></details>
    <button class="btn plain" id="download-lab">${icon('download',16)} Download code</button>
   </article>
   <div class="lab-workspace">
    <ol class="practice-loop" aria-label="Practice sequence"><li><strong>Predict</strong><span>Trace one output before running the code.</span></li><li><strong>Build</strong><span>Use the supplied inputs and run your solution.</span></li><li><strong>Verify</strong><span>Check the answer and explain any mismatch.</span></li></ol>
    ${editor(lab)}
    <div class="panel lab-follow-up"><strong>Verification</strong><p>${verification} ${flexible}</p><div id="lab-feedback">${labFollowUp(chapter,index)}</div></div>
   </div>
  </div>`;
}

function examView(c) {
 const ex=state.exams[c.id]??{};
 const entry=state.interviews[c.id]??{};
 const result=interviewStatus(state,c);
 if(route[3]!=='technical') return `${interviews.overview(c,state)}
  <section class="panel interview-spaced">
   <h2>Prepare for both exams</h2><p>${readyForExam(state,c)?'You have completed the lessons and labs.':'Use the lessons and labs to practice the methods, then take each exam independently.'}</p>
   ${examCoverage(c)}
   <div class="actions"><a href="#chapter/${c.id}/labs" class="btn secondary">Open practice labs</a><a href="#interview/${c.id}/recall" class="btn secondary">Retrieve and explain</a></div>
   ${ex.attempts?.length?`<p class="muted">Earlier combined-exam best score · ${ex.best}/100.</p>`:''}
   ${ex.archivedDrafts?.length?'<button class="btn secondary" id="download-old-exam">Download earlier drafts</button>':''}
  </section>`;
 const challenge={...c.exam.challenge,chapterId:c.id};
 if(!ex.active) return `<section class="panel forge-lesson interview-width"><a href="#chapter/${c.id}/exam" class="back-link">← Both exams</a><h2>Technical skills exam</h2>
  <p>Build a runnable solution, verify the tested interface and boundary conditions, then submit a passing result. The knowledge result is recorded separately.</p>
  ${entry.codingPassedAt?`<p class="notice success">Recorded technical result · 100%. ${result.passed?'Topic passed.':'Complete the knowledge exam to pass the topic.'}</p>`:''}
  <button id="start-coding-skills" class="btn primary interview-fit">${entry.codingPassedAt?'Retake skills exam':'Start skills exam'}</button>${examCoverage(c)}</section>`;
 const verified=examCodeVerified(c,ex.active);
 return `<section class="panel exam-challenge"><a href="#chapter/${c.id}/exam" class="back-link">← Both exams</a>
   <div class="eyebrow">Technical skills exam</div><h2>${esc(challenge.title)}</h2><div class="prose">${challenge.prompt}</div>
   <details><summary>Dataset and setup</summary><pre>${esc(challenge.setup||'No additional setup.')}</pre></details>
   <p class="muted">Before submitting, trace a boundary input and be ready to explain which test catches the most likely failure.</p>
   ${editor(challenge,true)}
   <p id="exam-code-status" class="notice ${verified?'success':''}">${verified?'The current code passes all checks.':'Use Check answer to run the checks.'}</p>
   <div class="actions"><button id="submit-coding-skills" class="btn primary" ${verified&&!busy?'':'disabled'}>Submit passing code</button>${result.passed?`<a class="btn secondary" href="${afterChapter(c).url}">${afterChapter(c).label}</a>`:''}</div>
 </section>`;
}
function examCodeVerified(chapter,attempt){
 const id=chapter.exam.challenge.id;
 const replays=pythonPracticeCheck(id).variants.length>0||!!rTransfer(id);
 return Boolean(attempt?.codePassed&&attempt.verifiedCode===attempt.code&&(!replays||attempt.verifiedReplay));
}
function afterChapter(chapter) {
  if (isStarter(chapter)) {
    const next = starterChapters[starterIndex(chapter) + 1] ?? chapters[0];
    return {url:'#chapter/'+next.id+'/material', label:'Open '+chapterLabel(next)};
  }
  const next = sequence[sequence.findIndex(item => item.id === chapter.id) + 1];
  if (!next) return {url:'#projects', label:'Continue learning'};
  const url = next.type === 'project' ? '#projects/'+next.id : '#chapter/'+next.id+'/material';
  return {url, label:'Continue learning'};
}
function projectScore(id){const p=state.projects[id];return p?.ratings?.length===5?Math.round(p.ratings.reduce((a,b)=>a+(Number(b)||0),0)/20*100):0;}
function projectView(){const p=projects.find(p=>p.id===route[1]);if(!p)return `${pageHead('Portfolio projects','Portfolio projects','Four projects that turn a business brief into reproducible work.')}<div class="project-grid">${projects.map((p,i)=>`<a class="project-card" href="#projects/${p.id}"><div class="project-art art-${i}"><span>${['SELECT → INSIGHT','RAW → READY','A / B → EVIDENCE','MODEL → IMPACT'][i]}</span><div class="project-art-bars">${[30,55,45,75,65].map(h=>`<i style="height:${h}%"></i>`).join('')}</div><b>0${i+1}</b></div><div class="project-card-body"><div class="eyebrow">${p.tag}</div><h2>${p.title}</h2><p>${p.subtitle}</p><div class="row-between"><span>${projectScore(p.id)?'Self-assessed score: '+projectScore(p.id)+'/100':'Brief, dataset & rubric'}</span>${icon('arrow')}</div></div></a>`).join('')}</div><div class="honest-note">${icon('book')}<p><strong>Projects use a self-assessment rubric.</strong> Ask a mentor or peer to review your code, analysis, and conclusions.</p></div>`;
 const current=state.projects[p.id]||{ratings:[0,0,0,0,0]};return `<a class="back-link" href="#projects">← All projects</a>${pageHead(`PROJECT ${p.id.slice(1)}`,esc(p.title),esc(p.subtitle),badge(p.tag,'green'))}<div class="project-detail"><article><section class="panel"><h2>Brief</h2><p>${p.brief}</p><div class="lesson-links"><strong>Skills to review before this project</strong>${p.preparation.map(id => {
    const chapter = chapters.find(item => item.id === id);
    return `<a href="#chapter/${id}/material">Chapter ${chapter.order}: ${esc(chapter.title)}</a>`;
  }).join('')}</div><h3>Questions to answer</h3><ol class="spaced">${p.questions.map(q=>`<li>${q}</li>`).join('')}</ol><h3>Deliverables</h3><ul class="spaced">${p.deliverables.map(q=>`<li>${q}</li>`).join('')}</ul><h3>Project plan</h3>${p.steps.map(q=>`<p>${q}</p>`).join('')}</section><section class="panel"><h2>Self-assessment rubric</h2><p>Score 0 for missing, 1 for major issues, 2 for partly correct, 3 for correct and clear, and 4 for correct, tested, and reproducible. Aim for at least 80/100 after completing the deliverables.</p>${p.rubric.map((r,i)=>`<label class="rubric-row">${esc(r)}<select data-rating="${i}" aria-label="Score ${esc(r)}">${[0,1,2,3,4].map(v=>`<option value="${v}" ${Number(current.ratings?.[i])===v?'selected':''}>${v} / 4</option>`).join('')}</select></label>`).join('')}<div class="rubric-score">Rubric score <strong id="rubric-score">${projectScore(p.id)}/100</strong><span>Self-assessment</span></div><label class="field-label">Deliverable or repository URL<input id="project-url" type="url" placeholder="https://github.com/…" value="${esc(current.url||'')}"></label><label class="field-label">Decision memo & reviewer notes<textarea id="project-memo" rows="6" placeholder="Decision, evidence, limitations, and reviewer feedback…">${esc(current.memo||'')}</textarea></label><button class="btn primary" id="export-project">${icon('download',16)} Export submission</button></section></article><aside><section class="panel sticky"><div class="eyebrow">Project toolkit</div><h3>Project data</h3><p>Synthetic data generated with seed 42. For order projects, values are in USD. Each order row covers one order in one category. Net sales on paid orders equal quantity × unit_price × (1 − discount). Cost equals quantity × unit_cost.</p>${p.files.map(f=>`<button class="download-file" data-dataset="${f}">${icon('download',17)} ${f}<span>CSV</span></button>`).join('')}<button class="download-file" id="download-sql">${icon('download',17)} dataset.sql<span>SQL</span></button><button class="download-file" id="project-starter">${icon('code',17)} starter.${p.ext}<span>CODE</span></button><button class="download-file" id="project-brief">${icon('book',17)} project-brief.md<span>MD</span></button><div class="divider"></div><p class="muted">Project datasets differ from lab fixtures. Use VS Code, Jupyter, RStudio, or a BI tool. Download the starter and save a link to your finished work here.</p><a class="resource-link" href="#guide">Environment & dashboard guide →</a></section></aside></div>`;}
function progressView(){const count=chapters.filter(c=>interviewStatus(state,c).passed).length,code=chapters.flatMap(c=>c.labs).filter(l=>state.labs[l.id]?.passed).length,seconds=state.sessions.reduce((a,s)=>a+s.seconds,0),attempts=allChapters.flatMap(c=>(state.exams[c.id]?.attempts||[]).map(a=>({...a,c}))).sort((a,b)=>b.at-a.at);return `${pageHead('Evidence over intention','Review your progress','Track both exam results, retrieval practice and portfolio work.')}<div class="progress-log">${forgeLog(state,esc)}</div><div class="atlas-progress-grid">${masteryChart(state,esc,icon)}<div id="atlas-focus-chart">${focusChart(state,esc)}</div></div>${forge.progress(state)}<div class="stats-grid">${[[`${count}/24`,'Coding chapters with both passes'],[`${code}/${chapters.reduce((total,c)=>total+c.labs.length,0)}`,'Labs passed'],[`${(seconds/3600).toFixed(1)}h`,'Focus time recorded'],[`${projects.filter(p=>projectScore(p.id)>=80).length}/4`,'Project rubric ≥80']].map(([n,l])=>`<div class="stat-card"><span>${l}</span><strong>${n}</strong></div>`).join('')}</div><div class="dashboard-grid"><section class="panel"><h2>Coding chapter progress</h2>${[...new Set(chapters.map(c=>c.track))].map(t=>{const all=chapters.filter(c=>c.track===t),n=all.filter(c=>isPassed(state,c.id)).length;return `<div class="skill-row"><div class="row-between"><strong>${esc(displayLabel(t))}</strong><span>${n}/${all.length} chapters</span></div><div class="progress-bar"><span style="width:${n/all.length*100}%"></span></div></div>`;}).join('')}<p class="muted">The bars show chapter passes in this course.</p></section><section class="panel"><h2>Revisit what you learned</h2><p><a href="#review">Open the adaptive retrieval queue.</a> Revisit coding labs after 1, 3, 7 and 14 days. Explain the approach from memory, then change one assumption and solve again.</p>${chapters.filter(c=>isPassed(state,c.id)).map(c=>{const since=Math.floor((Date.now()-(state.exams[c.id]?.lastPassedAt||Date.now()))/86400000),last=state.review.filter(r=>r.id===c.id).at(-1),due=[1,3,7,14].some(d=>since>=d&&(!last||last.at<(state.exams[c.id]?.lastPassedAt||0)+d*86400000));return `<div class="review-due"><a href="#chapter/${c.id}/labs">${esc(c.title)}</a><button class="btn small ${due?'primary':'secondary'}" data-review="${c.id}">${due?'Review now':'Log review'}</button></div>`;}).join('')||'<div class="empty-small">Your first review appears after you pass a chapter.</div>'}<div class="divider"></div><h3>Portfolio readiness</h3><p>Aim to pass both exams in each core chapter, complete four projects, explain your tradeoffs, and get at least one external review. Then apply those skills to new data.</p></section></div><section class="panel"><h2>Earlier combined exam history</h2>${attempts.length?`<div class="table-scroll"><table><thead><tr><th>Chapter</th><th>Date</th><th>Score</th><th>Code</th><th>Version</th><th>Result</th></tr></thead><tbody>${attempts.slice(0,60).map(a=>`<tr><td>${esc(chapterLabel(a.c))} · ${esc(a.c.title)}</td><td>${new Date(a.at).toLocaleString('en-US')}</td><td>${a.score}/100</td><td>${a.codePassed?'Passed':'Failed'}</td><td>${a.revision ?? 1}</td><td>${badge(a.passed?'Passed':'Retry',a.passed?'green':'orange')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No earlier combined attempts. New assessment results appear by topic.</p>'}</section>`;}
function settings(){
  return `${pageHead('Your learning, your data','Manage your progress','Sign in to sync progress between your laptop and phone. A JSON backup works without an account.')}
    ${cloud?cloud.panel():''}
    <div class="settings-grid">
      <section class="panel"><h2>Export & import progress</h2>
        <p>The JSON backup includes both exam results, review history, artifact evidence, coding work and portfolio rubrics. Import it if you switch browsers, change the site address, or clear browser data.</p>
        <button class="btn primary" id="export-progress">${icon('download',17)} Export progress (.json)</button>
        <div class="divider"></div><h3>Restore a backup</h3><p>Import downloads a copy of your current progress before replacing it. Choose one of your own exports.</p>
        <label class="file-picker">Choose a JSON file<input type="file" id="import-progress" accept=".json,application/json"></label><p id="import-status" role="status"></p>
      </section>
      <section class="panel"><h2>Study tools</h2>
        <h3>Focus timer</h3><p>Start the 50-minute timer from the top bar. It records time while the page is active and the timer is running.</p>
        <h3>Appearance</h3>${workspace.motionControl()}
        <h3>Privacy & runtime</h3><p>Code and grading run in your browser. Pyodide and WebR load runtimes and packages from their distribution servers. Use the included practice data.</p>
        <p class="muted">This course uses browser-based self-assessment. Answer keys and tests are included with the app.</p>
      </section>
    </div>`;
}

function guide() {
  return `${pageHead('Study guide','Build skills you can reuse','Work through the same cycle in each chapter: study a worked example, practice it, then apply it to a new case.')}
  <div class="guide-layout">
    <article class="panel prose">
      <h2>Choose a technical track</h2><p>Use the <a href="#skills">skill map</a> to follow a role path or find a specific skill. Each module moves from a worked example to a drill, an artifact and a new assessment case. Pass both the knowledge and technical skills exams. Use Retrieval review to revisit missed methods. Workbenches that use desktop tools have a self-review checklist and starter files.</p><h2>Build coding fluency</h2>
      <p>Build the foundations of Python, query and validate relational data in SQL, clean and visualize data with pandas, analyze experiments with statistics and R, and evaluate machine learning models against sensible baselines. The four portfolio projects bring those skills together.</p>
      <h2>Start at your level</h2>
      <p>Open <a href="#starter">Python Starter</a> if lists, loops, records, or functions are new to you. Work through the five short chapters before opening the coding curriculum. Each starter chapter includes worked examples, practice, and a checkpoint.</p>
      <h2>Study one chapter at a time</h2>
      <ol>
        <li>Read the chapter objectives and worked examples. Predict the output before checking it.</li>
        <li>Start with the foundation lab, then try the applied and stretch labs. Each lab links to the lessons that teach its approach.</li>
        <li>Change the sample data and explain what should change in the output. For analyst work, check row grain, population, and denominators. For modeling, check the split, baseline, and evaluation metric.</li>
        <li>Review the exam coverage, then take the exam when ready. Pass the knowledge exam with five of six correct, then pass the technical coding checks separately.</li>
        <li>After submission, open the linked lessons for any case you missed. Reattempt after you can explain and reproduce the approach.</li>
      </ol>
      <h2>Project tools</h2>
      <p>Labs run in the browser. For the projects, use <a href="https://code.visualstudio.com/docs/python/python-tutorial" target="_blank" rel="noopener">VS Code</a> or Jupyter for Python, <a href="https://posit.co/download/rstudio-desktop/" target="_blank" rel="noopener">RStudio</a> for R, and the <a href="https://sqlite.org/cli.html" target="_blank" rel="noopener">SQLite CLI</a> for SQL. The dashboard deliverable can be a notebook with plots and a reproducible filter function. A dedicated BI tool is optional.</p>
      <pre>python -m venv .venv
# Windows PowerShell
./.venv/Scripts/python.exe -m pip install pandas numpy matplotlib scipy scikit-learn jupyter
./.venv/Scripts/python.exe -m jupyter notebook</pre>
      <h2>Demonstrate readiness</h2>
      <p>Keep an analysis that another person can rerun, a decision memo that states its assumptions, and an evaluation that holds up on new data. The exams check course skills. The projects give you room to justify decisions and respond to peer feedback.</p>
      <p>Course design reference: <a href="https://www.cmu.edu/teaching/assessment/basics/alignment.html" target="_blank" rel="noopener">Carnegie Mellon University, aligning instruction and assessment</a>.</p>
    </article>
    <aside><section class="panel sticky"><h3>Runtime help</h3><p>The first run downloads the language runtime and packages. If a run stalls, stop it and try again once your connection is stable.</p><a class="btn secondary" href="#settings">Back up progress ${icon('download',16)}</a></section></aside>
  </div>`;
}
function currentChapter(){return allChapters.find(c=>c.id===route[1])||chapters[0];}
function labIndexFor(chapter){
 const requested=Number(route[3]);
 if(Number.isInteger(requested)&&requested>=1&&requested<=chapter.labs.length)return requested-1;
 const next=chapter.labs.findIndex(lab=>!state.labs[lab.id]?.passed);
 return Math.max(0,next);
}
function currentLab(){
 const c=currentChapter();
 if(route[2]==='exam')return {...c.exam.challenge,chapterId:c.id};
 return c.labs.find(lab=>lab.id===$('#code-editor')?.dataset.lab)??c.labs[labIndexFor(c)];
}
function setProjectField(field,value){const p=projects.find(p=>p.id===route[1]);state.projects[p.id]||={ratings:[0,0,0,0,0]};state.projects[p.id][field]=value;save();}
function bind(){
 $('#timer-toggle')?.addEventListener('click',()=>{timerRunning=!timerRunning;$('#focus-label').textContent=timerRunning?'Pause':'Focus';});
 $$('.read-btn').forEach(b=>b.addEventListener('click',()=>{const c=currentChapter();if(!state.read[`${c.id}-${b.dataset.lesson}`])logActivity(state);state.read[`${c.id}-${b.dataset.lesson}`]=true;save();b.classList.replace('primary','secondary');b.setAttribute('aria-pressed','true');b.innerHTML=icon('check',16)+' Marked complete';const tab = $('.tabs a.selected span');
   if (tab) tab.textContent = c.lessons.filter((_,i) => state.read[c.id+'-'+i]).length + '/3';
   const marker = $('.lesson-menu a[aria-current] span');
   if (marker) marker.textContent = '✓';
   toast('Lesson marked complete.');}));
 $('#chapter-note')?.addEventListener('input',e=>{state.notes[currentChapter().id]=e.target.value;save();});
 $('#code-editor')?.addEventListener('input',e=>{const l=currentLab();if(route[2]==='exam'){const a=state.exams[l.chapterId]?.active;if(a){a.code=e.target.value;a.codePassed=false;$('#submit-coding-skills').disabled=true;const s=$('#exam-code-status');if(s){s.className='notice';s.textContent='Your code changed. Run the tests again before submitting.';}}}else{state.code[l.id]=e.target.value;}save();});
 $('#code-editor')?.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();$('#run-code')?.focus();return;}if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();const t=e.target,start=t.selectionStart,end=t.selectionEnd;t.setRangeText('    ',start,end,'end');t.dispatchEvent(new Event('input'));}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runCode(true);}});
 $('#run-code')?.addEventListener('click',()=>runCode(false));$('#check-code')?.addEventListener('click',()=>runCode(true));$('#inspect-plan')?.addEventListener('click',()=>runCode(false,true));$('#stop-code')?.addEventListener('click',()=>stopCode('Execution stopped. Your code was saved. The runtime will reload on the next run.'));
 $('#reset-code')?.addEventListener('click',()=>{if(busy)return;const l=currentLab();download(`backup-${l.id}.${l.language==='sql'?'sql':l.language==='r'?'R':'py'}`,$('#code-editor').value);$('#code-editor').value=l.starter;$('#code-editor').dispatchEvent(new Event('input'));toast('Your previous code was downloaded and the starter restored.');});
 $('#solution-details')?.addEventListener('toggle',e=>{if(e.target.open){const l=currentLab();state.labs[l.id]||={};state.labs[l.id].assisted=true;save();}});
 $('#download-lab')?.addEventListener('click',()=>{const l=currentLab();download(`${l.id}.${l.language==='sql'?'sql':l.language==='r'?'R':'py'}`,$('#code-editor').value);});
 $('#start-coding-skills')?.addEventListener('click',()=>{
   const c=currentChapter();
   const ex=state.exams[c.id]??={attempts:[],best:0};
   if(ex.active)return;
   ex.active={revision:ASSESSMENT_REVISION,answers:[],code:state.code[c.exam.challenge.id]??c.exam.challenge.starter,codePassed:false,started:Date.now()};
   save();render();
 });
 $('#submit-coding-skills')?.addEventListener('click',finishCodingSkills);
 $('#download-old-exam')?.addEventListener('click',()=>{
   const c=currentChapter(),draft=state.exams[c.id]?.archivedDrafts;
   if(draft)download(c.id+'-earlier-exam-drafts.json',JSON.stringify(draft,null,2),'application/json');
 });
 $$('[data-dataset]').forEach(b=>b.addEventListener('click',()=>download(b.dataset.dataset,asCSV(datasets()[b.dataset.dataset]),'text/csv')));
 $('#download-sql')?.addEventListener('click',()=>{const p=projects.find(p=>p.id===route[1]),d=datasets();download('dataset.sql',asSQL(Object.fromEntries(p.files.map(f=>[f,d[f]]))));});
 $('#project-starter')?.addEventListener('click',()=>{const p=projects.find(p=>p.id===route[1]);download(`starter.${p.ext}`,p.starter);});
 $('#project-brief')?.addEventListener('click',()=>{const p=projects.find(p=>p.id===route[1]);download(`${p.id}-brief.md`,`# ${p.title}\n\n${p.brief}\n\n## Questions\n${p.questions.map(q=>'- '+q).join('\n')}\n\n## Deliverables\n${p.deliverables.map(q=>'- '+q).join('\n')}\n\n## Rubric (0–4 per criterion, target 80/100)\n${p.rubric.map(q=>'- '+q).join('\n')}\n\nSynthetic data generated with seed 42. Assess your work against the rubric and ask for peer review.`);});
 $$('[data-rating]').forEach(e=>e.addEventListener('change',()=>{const p=projects.find(p=>p.id===route[1]),r=[...(state.projects[p.id]?.ratings||[0,0,0,0,0])];r[Number(e.dataset.rating)]=Number(e.value);setProjectField('ratings',r);$('#rubric-score').textContent=projectScore(p.id)+'/100';}));
 $('#project-url')?.addEventListener('input',e=>setProjectField('url',e.target.value));$('#project-memo')?.addEventListener('input',e=>setProjectField('memo',e.target.value));$('#export-project')?.addEventListener('click',()=>{const p=projects.find(p=>p.id===route[1]);download(`${p.id}-submission.json`,JSON.stringify({project:p.title,assessment:'self-assessed',score:projectScore(p.id),...(state.projects[p.id]||{})},null,2),'application/json');});
 $$('[data-review]').forEach(e=>e.addEventListener('click',()=>{state.review.push({id:e.dataset.review,at:Date.now()});save();toast('Review session recorded.');render();}));
 $('#export-progress')?.addEventListener('click',exportProgress);$('#import-progress')?.addEventListener('change',importProgress);
}
function exportProgress(){if(recoveryRaw){download(`dataforge-recovery-${today()}.json`,recoveryRaw,'application/json');recoveryRaw='';recoverySaved=true;}download(`dataforge-progress-${today()}.json`,JSON.stringify(state,null,2),'application/json');toast('Progress backup downloaded.');}
async function importProgress(e){const file=e.target.files[0];if(!file)return;try{if(file.size>10000000)throw Error('The file exceeds 10 MB.');const v=validateImport(JSON.parse(await file.text()));exportProgress();if(busy)stopCode('Execution stopped for import.');state=v;archiveOlderExamDrafts(state);save();render();toast('Backup imported. Your previous progress was downloaded.');}catch(err){$('#import-status').textContent='Import failed: '+err.message;}}
function getWorker(language){const key=language==='r'?'r':'python';if(!workers[key]){const w=(key==='r' ? new Worker(new URL('./r-worker.js',import.meta.url),{type:'module'}) : new Worker(new URL('./python-worker.js',import.meta.url),{type:'module'}));w.onmessage=e=>handleResult(e.data);w.onerror=e=>{if(activeJob){handleResult({id:activeJob.id,ok:false,error:'The runtime could not load. Check your connection and try again. '+(e.message||'')});}w.terminate();delete workers[key];};workers[key]=w;}return workers[key];}
function runtimeStatus(text){if($('#runtime-status'))$('#runtime-status').textContent=text;}
function controls(){
 for(const id of ['run-code','check-code','inspect-plan','reset-code'])if($('#'+id))$('#'+id).disabled=busy;
 if($('#stop-code'))$('#stop-code').disabled=!busy;
 const submit=$('#submit-coding-skills'),chapter=currentChapter();
 if(submit)submit.disabled=busy||!examCodeVerified(chapter,state.exams[chapter.id]?.active);
}
function runCode(grade,plan=false){
 if(busy)return;
 const l=currentLab(),c=currentChapter(),exam=route[2]==='exam',code=$('#code-editor').value;
 busy=true;
 const id=++request;
 activeJob={id,l,c,exam,grade,plan,code};
 runtimeStatus('Starting…');
 $('#code-output').textContent=plan?'Inspecting the plan…':grade?'Running the checks…':'Running code…';
 $('#query-table').innerHTML='';
 controls();
 activeJob.timeout=setTimeout(()=>stopCode('Execution reached the 180-second limit. Your code was saved. Check your connection and look for loops that never terminate.'),180000);
 getWorker(l.language).postMessage({id,exerciseId:l.id,language:l.language,code,setup:l.setup||'',tests:grade?l.tests||'':'',
  expectedSQL:grade?l.expectedSQL||'':'',sqlVariant:grade&&l.language==='sql'?sqlTransfer(l.id):'',grade,plan});
}
function gradeReport(result,passed){
 const score=result.score;
 const head=score?.total?`${passed?'✓':'×'} ${score.passed}/${score.total} checks passed (${Math.round(score.passed/score.total*100)}%)${passed?'':' · keep going, any correct approach passes'}`:passed?'✓ All checks passed.':'× The checks did not pass.';
 const lines=[...(result.failures??[]).map(f=>'• '+f),...(result.notes??[]).map(n=>'ℹ '+n)];
 return head+(lines.length?'\n'+lines.join('\n'):'')+(passed?'\nYour approach does not need to match the reference solution.':'');
}
function handleResult(result){
 if(!activeJob||result.id!==activeJob.id)return;
 if(result.type==='status'){runtimeStatus(result.message);return;}
 const job=activeJob;
 clearTimeout(job.timeout);
 busy=false;
 activeJob=null;
 const changed=$('#code-editor')?.value!==job.code;
 const passed=result.ok&&result.passed&&job.grade&&!changed;
 const pct=result.score?.total?Math.round(result.score.passed/result.score.total*100):null;
 if(job.grade&&!job.exam&&!changed&&pct!==null&&pct>(state.labs[job.l.id]?.best??-1)){state.labs[job.l.id]={...(state.labs[job.l.id]||{}),best:pct};save();}
 if(passed){
  if(job.exam){
   const attempt=state.exams[job.c.id]?.active;
   if(attempt&&attempt.code===job.code){attempt.codePassed=true;attempt.verifiedCode=job.code;attempt.verifiedReplay=true;}
  }else{
   state.labs[job.l.id]={...(state.labs[job.l.id]||{}),passed:true,revision:ASSESSMENT_REVISION,at:Date.now()};
  }
  save();
 }
 controls();
 const output=$('#code-output');
 const table=$('#query-table');
 if(output){
  const message=!result.ok?'× '+result.error:job.plan?'Query plan below. Compare the search keys with the predicates in your query.':!job.grade?'✓ Execution complete. Use Check answer to grade your work.':
   changed?'Your code changed during the run. Check the current draft again.':gradeReport(result,passed);
  output.textContent=(result.output?result.output+'\n\n':'')+message;
  output.className='output '+(result.ok?'ok':'error');
  runtimeStatus(result.ok?'Complete':'Needs attention');
 }
 if(table&&result.table){
  table.innerHTML=`<div class="table-scroll" tabindex="0" role="region" aria-label="${job.plan?'Query plan':'Query results'}"><table><thead><tr>${result.table.columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${result.table.rows.slice(0,100).map(row=>`<tr>${row.map(value=>`<td>${value===null?'<em>NULL</em>':esc(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 }
 if(job.exam&&$('#exam-code-status')){
  const attempt=state.exams[job.c.id]?.active;
  const message=$('#exam-code-status');
  const verified=examCodeVerified(job.c,attempt);
  message.className='notice '+(verified?'success':'');
  message.textContent=verified?'✓ The current code passes and is ready to submit.':'The current draft needs a passing check before submission.';
 }
 if(passed&&!job.exam){
  const count=$('.tabs a.selected span');
  const marker=$('.lab-choice.selected > span');
  const feedback=$('#lab-feedback');
  if(count)count.textContent=job.c.labs.filter(lab=>state.labs[lab.id]?.passed).length+'/'+job.c.labs.length;
  if(marker)marker.innerHTML=icon('check',16);
  if(feedback)feedback.innerHTML=labFollowUp(job.c,job.c.labs.indexOf(job.l));
 }
 if(passed)toast(job.exam?'Coding task passed.':'Lab passed. Progress saved.');
}
function stopCode(message){if(!activeJob)return;const key=activeJob.l.language==='r'?'r':'python';workers[key]?.terminate();delete workers[key];clearTimeout(activeJob.timeout);activeJob=null;busy=false;controls();if($('#code-output'))$('#code-output').textContent=message;runtimeStatus('Stopped');}
function finishCodingSkills(){
 const c=currentChapter(),ex=state.exams[c.id],active=ex?.active;
 if(busy||!examCodeVerified(c,active))return;
 const entry=newInterview(state,c.id),now=Date.now();
 entry.codingPassedAt=now;
 state.code[c.exam.challenge.id]=active.code;
 delete ex.active;
 if(interviewStatus(state,c).passed)ex.lastPassedAt=now;
 save();location.hash='#chapter/'+c.id+'/exam';
 toast(interviewStatus(state,c).passed?'Both exams passed.':'Technical skills exam passed.');
}
setInterval(()=>{if(!timerRunning)return;clockSeconds--;const d=today();let s=state.sessions.find(s=>s.date===d);if(!s){s={date:d,seconds:0};state.sessions.push(s);}s.seconds++;if(s.seconds%10===0)save();const chart=$("#atlas-focus-chart");if(chart&&s.seconds%60===0)chart.innerHTML=focusChart(state,esc);if(clockSeconds<=0){timerRunning=false;clockSeconds=50*60;save();toast('50 minutes completed. Take a break before starting another session.');}if($('#focus-time'))$('#focus-time').textContent=formatTime(clockSeconds);if($('#focus-label'))$('#focus-label').textContent=timerRunning?'Pause':'Focus';},1000);
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus();$('#main').scrollIntoView();});
window.addEventListener('hashchange',()=>{
  const onCurriculum=route[0]==='roadmap';
  if(busy)stopCode('Navigation stopped execution. Your code was saved.');
  render();
  if(onCurriculum&&route[0]==='roadmap'){
    const heading=$('#track-title');
    const toolbarBottom=$('.topbar').getBoundingClientRect().bottom;
    if(window.matchMedia('(max-width:820px)').matches||heading.getBoundingClientRect().top<toolbarBottom){
      heading.scrollIntoView({block:'start'});
    }
    heading.focus({preventScroll:true});
    return;
  }
  window.scrollTo(0,0);
  const focus=$('#interview-question')??$('#main');
  focus.focus({preventScroll:true});
  if(focus.id==='interview-question'&&focus.getBoundingClientRect().bottom>window.innerHeight){
    focus.scrollIntoView({block:'start'});
  }
});
document.addEventListener('click',event=>{
  const menu=$('.mobile-navigation[open]');
  if(menu&&!menu.contains(event.target))menu.open=false;
  if(menu&&event.target.closest('.mobile-navigation a'))menu.open=false;
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const menu=$('.mobile-navigation[open]');
  if(!menu)return;
  menu.open=false;
  menu.querySelector('summary').focus();
});
window.addEventListener('pagehide',save);
render();
