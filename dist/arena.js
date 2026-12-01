// Interview Arena: every CV skill drilled in two dimensions — knowledge and hands-on technical tests —
// plus explain-aloud interview prompts, a capability mind map, role milestones and mock interview loops.
import {dataSkills} from './arena-data.js';
import {biSkills} from './arena-bi.js';
import {financeSkills} from './arena-finance.js';
import {deliverySkills} from './arena-delivery.js';
import {techSkills} from './arena-tech.js';
import {mocks} from './arena-mocks.js';

export const domains = [
  {id:'data', title:'Data & analytics', short:'Data'},
  {id:'bi', title:'Excel, BI & reporting', short:'Excel & BI'},
  {id:'finance', title:'Cost & finance', short:'Cost & finance'},
  {id:'delivery', title:'Delivery & improvement', short:'Delivery'},
  {id:'tech', title:'Software, AI & engineering', short:'Software & eng.'},
];
export const roles = [
  {id:'da', title:'Data Analyst / BI', note:'SQL, Python, metrics, dashboards and statistics'},
  {id:'fpa', title:'FP&A / Cost Analyst', note:'Costing, variance, feasibility, Excel and BI'},
  {id:'pmo', title:'PMO / Program Coordinator', note:'Initiation, schedule, risk, lean and reporting'},
  {id:'tech', title:'Software, AI & Engineering', note:'Git, CI, LLM tooling, services and hardware'},
];
export const arenaSkills = [...dataSkills, ...biSkills, ...financeSkills, ...deliverySkills, ...techSkills];
export {mocks};

const short = {
  'sql-joins':'SQL joins','sql-ctes':'SQL CTEs','sql-windows':'Window functions','python-pandas':'Python & pandas','data-quality':'Data quality','metrics-kpi':'KPI & metrics','statistics':'Statistics & A/B',
  'excel-modeling':'Excel modelling','power-query':'Power Query','vba':'VBA','powerbi-dax':'Power BI & DAX','powerpoint':'PowerPoint story','openpyxl':'openpyxl',
  'cost-estimation':'Should-cost','target-costing':'Target costing','ve-va':'VE / VA','spend-analysis':'Spend & benchmark','budgets-variance':'Budget variance','feasibility':'NPV · IRR · payback','financial-ratios':'Financial ratios',
  'rca':'Root cause','kaizen-a3':'Kaizen · A3 · PDCA','process-mapping':'Process mapping','pm-initiation':'Project initiation','pm-schedule':'WBS · Gantt · CPM','pm-raci-risk':'RACI · risk · EVM','research-roadmap':'Issue tree · roadmap',
  'git':'Git','ci-pytest':'pytest · CI','ai-agents':'AI agents · LLM eval','rest-apis':'REST APIs','linux-systemd':'Linux · systemd','electrical-design':'Load · SLD · cables','esp32-embedded':'ESP32 firmware','mechanical-frame':'Mechanical frame',
};
const levelNames = ['Not started','Foundation','Practitioner','Interview-ready'];
const byId = new Map(arenaSkills.map(s=>[s.id,s]));
const mockById = new Map(mocks.map(m=>[m.id,m]));
const draftKey = 'dataforge-arena-drafts';
const PASS_K = 80, PASS_P = 75;

function seeded(seed){let x=seed%2147483647||7;return ()=>(x=x*16807%2147483647)/2147483647;}
function shuffleIdx(n,seed){const r=seeded(seed),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

export function createArena({esc, icon, getState, save, render, toast, download, logActivity, titleOf=id=>id}) {
  const text = value => esc(value).replace(/\n/g,'<br>');
  const store = () => { const s=getState(); s.arena ??= {s:{},m:{}}; s.arena.s ??= {}; s.arena.m ??= {}; return s.arena; };
  const rec = id => { const a=store(); return a.s[id] ??= {}; };
  const peek = id => getState().arena?.s?.[id] ?? {};
  const mockRec = id => { const a=store(); return a.m[id] ??= {}; };
  const taskDone = (skillId, taskId) => !!peek(skillId).t?.[taskId];
  const mockPartDone = (mockId, partId) => !!getState().arena?.m?.[mockId]?.t?.[partId];
  const criteria = s => { const r=peek(s.id); return [ (r.k??0)>=PASS_K, s.tasks.every(t=>r.t?.[t.id]), (r.p??0)>=PASS_P ]; };
  const level = s => criteria(s).filter(Boolean).length;
  const mockDone = m => m.parts.every(p=>mockPartDone(m.id,p.id));
  let drafts = {}; try { drafts = JSON.parse(localStorage.getItem(draftKey)||'{}')||{}; } catch { drafts = {}; }
  const saveDraft = (id,value) => { drafts[id]=value; try{localStorage.setItem(draftKey,JSON.stringify(drafts));}catch{/* drafts stay in memory */} };
  const seeds = {};
  let mcqResult = null, worker = null, job = null, jobId = 0, timer = null, timerEnd = 0, destroyEditor = null;
  const promptState = {};
  const lastRun = {};

  function pips(s) {
    const [k,t,p] = criteria(s);
    const label = `Knowledge ${k?'passed':'open'}, technical ${t?'passed':'open'}, interview ${p?'ready':'open'}`;
    return `<span class="arena-pips" role="img" aria-label="${label}" title="${label}"><i${k?' class="on"':''}></i><i${t?' class="on"':''}></i><i${p?' class="on"':''}></i></span>`;
  }

  // ---------- Mind map ----------
  function mindmap(role) {
    const W=1040, cx=W/2, gap=28, step=27;
    const visible = s => role==='all' || s.roles.includes(role);
    const sides = [['data','bi','finance'],['delivery','tech']];
    const heights = sides.map(ids=>ids.reduce((a,id)=>a+arenaSkills.filter(s=>s.domain===id).length*step,0)+(ids.length-1)*gap);
    const H = Math.max(...heights) + 60, cy = H/2;
    const links=[], nodes=[], parts=[];
    sides.forEach((ids,side)=>{
      const dir = side===0 ? 1 : -1;
      let y = cy - heights[side]/2 + step/2;
      for (const id of ids) {
        const d = domains.find(x=>x.id===id), list = arenaSkills.filter(s=>s.domain===id);
        const y0 = y, y1 = y + (list.length-1)*step, dy = (y0+y1)/2, dx = cx + dir*190;
        const ready = list.filter(s=>level(s)===3).length;
        links.push(`<path class="mm-trunk" d="M${cx},${cy} C${cx+dir*90},${cy} ${dx-dir*100},${dy.toFixed(1)} ${dx-dir*64},${dy.toFixed(1)}"/>`);
        list.forEach((s,i)=>{
          const ly = y0 + i*step, lx = cx + dir*330, lv = level(s), dim = visible(s)?'':' dim';
          links.push(`<path class="mm-link${dim}" d="M${dx+dir*64},${dy.toFixed(1)} C${dx+dir*110},${dy.toFixed(1)} ${lx-dir*60},${ly.toFixed(1)} ${lx-dir*10},${ly.toFixed(1)}"/>`);
          nodes.push(`<a href="#arena/s/${s.id}" class="mm-leaf${dim}" data-level="${lv}"><title>${esc(s.title)} · ${levelNames[lv]}</title><circle cx="${lx}" cy="${ly.toFixed(1)}" r="8"/><text x="${lx+dir*16}" y="${(ly+4.5).toFixed(1)}" text-anchor="${dir>0?'start':'end'}">${esc(short[s.id]??s.title)}</text></a>`);
        });
        parts.push(`<g class="mm-domain"><rect x="${dx-64}" y="${(dy-22).toFixed(1)}" width="128" height="44" rx="10"/><text x="${dx}" y="${(dy-3).toFixed(1)}" text-anchor="middle" class="mm-domain-title">${esc(d.short)}</text><text x="${dx}" y="${(dy+13).toFixed(1)}" text-anchor="middle" class="mm-domain-count">${ready}/${list.length} ready</text></g>`);
        y = y1 + step + gap;
      }
    });
    const ready = arenaSkills.filter(s=>level(s)===3).length;
    return `<figure class="arena-mindmap panel"><figcaption><div><h2>Capability map</h2><p>Every technical skill from your CVs. Fill shows the level reached; click a skill to train it</p></div>
      <ul class="mm-legend">${levelNames.map((n,i)=>`<li><i data-level="${i}"></i>${n}</li>`).join('')}</ul></figcaption>
      <div class="mm-scroll"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Capability map: ${ready} of ${arenaSkills.length} skills interview-ready">${links.join('')}<g class="mm-center"><circle cx="${cx}" cy="${cy}" r="62"/><text x="${cx}" y="${cy-4}" text-anchor="middle" class="mm-center-num">${ready}<tspan class="mm-center-of">/${arenaSkills.length}</tspan></text><text x="${cx}" y="${cy+18}" text-anchor="middle" class="mm-center-label">interview-ready</text></g>${parts.join('')}${nodes.join('')}</svg></div></figure>`;
  }

  function milestones(role) {
    const list = role==='all' ? arenaSkills : arenaSkills.filter(s=>s.roles.includes(role));
    const ms = role==='all' ? mocks : mocks.filter(m=>m.role===role);
    const steps = [
      ['brain','Foundation','Knowledge test ≥ 80% on every skill', list.filter(s=>criteria(s)[0]).length, list.length],
      ['code','Hands-on','Every live technical test passed', list.filter(s=>criteria(s)[1]).length, list.length],
      ['mic','Interview-ready','Explain-aloud self-score ≥ 75% on every skill', list.filter(s=>criteria(s)[2]).length, list.length],
      ['trophy','Loop-ready','Every mock interview loop passed', ms.filter(mockDone).length, ms.length],
    ];
    let reached = true;
    return `<ol class="arena-milestones">${steps.map(([ic,title,desc,done,tot],i)=>{
      const full = tot>0 && done===tot; const current = reached && !full; const state = full?'done':current?'current':'locked'; if(!full) reached=false;
      return `<li class="ms ${state}"><span class="ms-mark">${full?icon('check',16):icon(ic,16)}</span><div><span class="ms-step">Milestone ${i+1}</span><strong>${title}</strong><p>${desc}</p>
        <span class="ms-bar"><i style="width:${tot?done/tot*100:0}%"></i></span><span class="ms-count">${done} / ${tot}</span></div></li>`;}).join('')}</ol>`;
  }

  function home(route) {
    const role = route[1]==='role' && roles.some(r=>r.id===route[2]) ? route[2] : 'all';
    const list = role==='all' ? arenaSkills : arenaSkills.filter(s=>s.roles.includes(role));
    const allCriteria = list.flatMap(criteria);
    const pct = allCriteria.length ? Math.round(allCriteria.filter(Boolean).length/allCriteria.length*100) : 0;
    const tests = list.reduce((a,s)=>a+s.tasks.length,0), passed = list.reduce((a,s)=>a+s.tasks.filter(t=>taskDone(s.id,t.id)).length,0);
    const ms = role==='all' ? mocks : mocks.filter(m=>m.role===role);
    const chip = (id,label) => `<a href="${id==='all'?'#arena':'#arena/role/'+id}" ${role===id?'aria-current="page"':''}>${esc(label)}</a>`;
    return `<div class="page-head arena-head"><div><p class="home-date">Interview Arena</p><h1>Prove every skill on your CV</h1>
        <p>Each technical skill from your four CVs is drilled the way technical interviews test it: a knowledge test, explain-aloud interview questions and a live hands-on test, then full mock loops built on realistic business issues</p></div></div>
      <nav class="arena-roles" aria-label="Filter by role">${chip('all','All skills')}${roles.map(r=>chip(r.id,r.title)).join('')}</nav>
      <div class="arena-summary">
        <div class="panel arena-stat"><span>Readiness</span><strong>${pct}<small>%</small></strong><p>Criteria met across ${list.length} skills</p></div>
        <div class="panel arena-stat"><span>Interview-ready skills</span><strong>${list.filter(s=>level(s)===3).length}<small>/${list.length}</small></strong><p>Knowledge, technical and interview passed</p></div>
        <div class="panel arena-stat"><span>Live tests passed</span><strong>${passed}<small>/${tests}</small></strong><p>SQL, Python, Excel, BI and case tests</p></div>
        <div class="panel arena-stat"><span>Mock loops</span><strong>${ms.filter(mockDone).length}<small>/${ms.length}</small></strong><p>Multi-part interviews on real issues</p></div>
      </div>
      ${milestones(role)}
      ${mindmap(role)}
      <section class="arena-method panel"><h2>How each skill is trained</h2><ol>
        <li><span>1</span><div><strong>Learn</strong><p>Open the linked lessons and read what interviewers listen for</p></div></li>
        <li><span>2</span><div><strong>Knowledge test</strong><p>Six scenario questions, 80% to pass, explanations after submitting</p></div></li>
        <li><span>3</span><div><strong>Explain aloud</strong><p>Answer interview questions against a two-minute timer, then score yourself on the model answer</p></div></li>
        <li><span>4</span><div><strong>Live technical test</strong><p>Timed tasks graded in the browser: SQL and Python run against hidden data; Excel and BI tests check your numbers</p></div></li>
        <li><span>5</span><div><strong>Mock loop</strong><p>A multi-part interview on a realistic business issue, with debrief and common pitfalls</p></div></li>
      </ol></section>
      ${domains.map(d=>{const ds=list.filter(s=>s.domain===d.id);return ds.length?`<section class="arena-domain"><header><h2>${esc(d.title)}</h2><span>${ds.filter(s=>level(s)===3).length}/${ds.length} interview-ready</span></header>
        <div class="arena-skill-grid">${ds.map(s=>`<a class="arena-skill" href="#arena/s/${s.id}"><div><h3>${esc(s.title)}</h3><p>${esc(s.cv)}</p></div><div class="arena-card-foot"><span class="arena-level" data-level="${level(s)}">${levelNames[level(s)]}</span>${pips(s)}</div></a>`).join('')}</div></section>`:'';}).join('')}
      <section class="arena-domain"><header><h2>Mock interview loops</h2><span>${ms.filter(mockDone).length}/${ms.length} passed</span></header>
        <div class="arena-mock-grid">${ms.map(m=>`<a class="arena-mock" href="#arena/m/${m.id}"><span class="arena-mock-role">${esc(roles.find(r=>r.id===m.role)?.title??'')} · ${m.minutes} min</span><h3>${esc(m.title)}</h3><p>${esc(m.style)}</p><div class="arena-card-foot"><span>${m.parts.filter(p=>mockPartDone(m.id,p.id)).length}/${m.parts.length} parts</span>${mockDone(m)?'<span class="arena-level" data-level="3">Passed</span>':''}</div></a>`).join('')}</div>
        <p class="arena-note">Loops are modelled on publicly described analyst, finance, cost, programme and engineering interviews. Real loops vary by company and team.</p></section>`;
  }

  // ---------- Skill page ----------
  function skillView(route) {
    const s = byId.get(route[2]);
    if (!s) return `<div class="panel"><h1>Skill not found</h1><a href="#arena">Back to the Interview Arena</a></div>`;
    const tab = ['brief','knowledge','interview','technical'].includes(route[3]) ? route[3] : 'brief';
    const r = peek(s.id), [k,t,p] = criteria(s), lv = level(s);
    const tabs = [['brief','Brief',''],['knowledge','Knowledge test',r.k!==undefined?`${r.k}%`:''],['interview','Explain aloud',r.p!==undefined?`${r.p}%`:''],['technical','Live technical test',`${s.tasks.filter(x=>taskDone(s.id,x.id)).length}/${s.tasks.length}`]];
    const body = tab==='knowledge'?knowledge(s):tab==='interview'?interview(s):tab==='technical'?technical(s,route):brief(s);
    return `<a class="back-link" href="#arena">← Interview Arena</a>
      <div class="chapter-head arena-skill-head"><div><div class="eyebrow">${esc(domains.find(d=>d.id===s.domain).title)}</div><h1>${esc(s.title)}</h1><p>On your CV: ${esc(s.cv)}</p>
        <div class="arena-crit">${[['Knowledge',k],['Technical',t],['Interview',p]].map(([n,v])=>`<span class="${v?'on':''}">${v?icon('check',14):''}${n}</span>`).join('')}<span class="arena-level" data-level="${lv}">${levelNames[lv]}</span></div></div></div>
      <nav class="tabs arena-tabs" aria-label="Skill sections">${tabs.map(([id,label,count])=>`<a href="#arena/s/${s.id}/${id}" class="${tab===id?'selected':''}" ${tab===id?'aria-current="page"':''}>${label}${count?` <span>${count}</span>`:''}</a>`).join('')}</nav>
      ${body}`;
  }

  function brief(s) {
    return `<div class="arena-brief">
      <section class="panel"><h2>What interviewers listen for</h2><ul class="arena-signals">${s.signals.map(x=>`<li>${icon('check',15)}<span>${esc(x)}</span></li>`).join('')}</ul></section>
      <section class="panel"><h2>Study plan</h2><ol class="arena-plan">${s.plan.map((x,i)=>`<li><span>${i+1}</span>${esc(x)}</li>`).join('')}</ol>
        <div class="arena-learn"><strong>Learn first</strong>${s.learn.map(id=>`<a href="${/^c\d\d$/.test(id)?'#chapter/'+id+'/material':'#skill/'+id+'/learn'}">${esc(titleOf(id))} ${icon('arrow',14)}</a>`).join('')}<a href="#library">Reference library ${icon('arrow',14)}</a></div></section>
      <section class="panel arena-next"><h2>Your path through this skill</h2>
        <a href="#arena/s/${s.id}/knowledge">${icon('brain',18)}<span><strong>Knowledge test</strong><small>${s.mcq.length} scenario questions · pass at ${PASS_K}%</small></span>${icon('chevron',16)}</a>
        <a href="#arena/s/${s.id}/interview">${icon('mic',18)}<span><strong>Explain aloud</strong><small>${s.prompts.length} interview questions with model answers</small></span>${icon('chevron',16)}</a>
        <a href="#arena/s/${s.id}/technical">${icon('code',18)}<span><strong>Live technical test</strong><small>${s.tasks.map(t=>t.level).join(' + ')} · ${s.tasks.reduce((a,t)=>a+t.minutes,0)} min</small></span>${icon('chevron',16)}</a>
      </section></div>`;
  }

  function knowledge(s) {
    seeds[s.id] ??= Date.now() % 100000 + 1;
    const r = peek(s.id);
    const result = mcqResult?.id===s.id ? mcqResult : null;
    return `<form class="arena-quiz" id="arena-quiz" data-skill="${s.id}">
      <p class="arena-intro">Answer all ${s.mcq.length}. Options are shuffled on every attempt. ${r.k!==undefined?`Best score so far: <strong>${r.k}%</strong>.`:''}</p>
      ${s.mcq.map(([q,opts,ans,why],qi)=>{
        const order = shuffleIdx(opts.length, seeds[s.id]+qi*31);
        const chosen = result?.answers[qi];
        return `<fieldset class="panel arena-q ${result?(chosen===ans?'right':'wrong'):''}"><legend><span>${qi+1}</span>${esc(q)}</legend>
          ${order.map(oi=>`<label class="answer-option ${result&&oi===ans?'is-answer':''}"><input type="radio" name="q${qi}" value="${oi}" ${chosen===oi?'checked':''} ${result?'disabled':''}><span>${esc(opts[oi])}</span></label>`).join('')}
          ${result?`<p class="arena-why"><strong>${chosen===ans?'Correct.':'Not quite.'}</strong> ${esc(why)}</p>`:''}</fieldset>`;}).join('')}
      <div class="arena-actions">${result?`<p class="notice ${result.score>=PASS_K?'success':''}">Score ${result.score}% · ${result.score>=PASS_K?'passed':'not passed yet'}. ${result.score>=PASS_K?'Move on to the explain-aloud questions.':'Read the explanations, review the lessons, then retake.'}</p><button type="button" class="btn secondary" id="arena-retake">Retake with a new order</button><a class="btn primary" href="#arena/s/${s.id}/interview">Explain aloud ${icon('arrow',16)}</a>`:
        `<button type="submit" class="btn primary">Submit answers</button>`}</div></form>`;
  }

  function interview(s) {
    const st = promptState[s.id] ??= s.prompts.map(()=>({open:false, checks:[]}));
    const r = peek(s.id);
    return `<div class="arena-prompts" data-skill="${s.id}">
      <p class="arena-intro">Answer each question out loud as if the interviewer were in the room. Start the timer, speak for up to two minutes, then reveal the model answer and tick only the points you actually covered. ${r.p!==undefined?`Best self-score: <strong>${r.p}%</strong>.`:''}</p>
      ${s.prompts.map(([q,points,follow],i)=>`<article class="panel arena-prompt"><header><span>${icon('mic',16)} Question ${i+1}</span><button type="button" class="btn secondary arena-say" data-say="${i}">${icon('timer',15)} <span>Start 2:00</span></button></header>
        <h3>${esc(q)}</h3>
        ${st[i].open?`<div class="arena-model"><p>A strong answer covers:</p>${points.map((pt,j)=>`<label><input type="checkbox" data-point="${i}-${j}" ${st[i].checks[j]?'checked':''}><span>${esc(pt)}</span></label>`).join('')}<p class="arena-follow"><strong>Likely follow-up:</strong> ${esc(follow)}</p></div>`:
          `<button type="button" class="btn plain arena-reveal" data-reveal="${i}">Reveal the model answer</button>`}</article>`).join('')}
      <div class="arena-actions"><button type="button" class="btn primary" id="arena-score" ${st.every(x=>x.open)?'':'disabled'}>Save self-score</button><span class="muted">${st.every(x=>x.open)?'':'Reveal every model answer first'}</span></div></div>`;
  }

  function technical(s, route) {
    const n = Math.min(s.tasks.length, Math.max(1, Number(route[4])||1)) - 1;
    const t = s.tasks[n];
    return `<div class="arena-task-picker">${s.tasks.map((x,i)=>`<a href="#arena/s/${s.id}/technical/${i+1}" class="${i===n?'selected':''}" ${i===n?'aria-current="step"':''}><span>${taskDone(s.id,x.id)?icon('check',15):String(i+1).padStart(2,'0')}</span><div><small>${esc(x.level)} · ${x.minutes} min · ${kindLabel(x.kind)}${peek(s.id).b?.[x.id]!==undefined?` · best ${peek(s.id).b[x.id]}%`:''}</small><strong>${esc(x.title)}</strong></div></a>`).join('')}</div>
      ${taskView(t, {owner:s.id, done:taskDone(s.id,t.id)})}`;
  }
  const kindLabel = k => ({sql:'SQL, graded live',python:'Python, graded live',numeric:'Results check',case:'Case with rubric'})[k] ?? k;

  function taskView(t, {owner, done, mock}) {
    const files = t.files?.length ? `<div class="arena-files"><strong>Files</strong>${t.files.map(([name],i)=>`<button type="button" class="btn secondary" data-file="${i}">${icon('file',15)} ${esc(name)}</button>`).join('')}<span class="muted">Build the answer in the real tool, then enter your results</span></div>` : '';
    const timerHtml = `<div class="arena-timer"><button type="button" class="btn secondary" id="arena-timer" data-minutes="${t.minutes}">${icon('timer',15)} <span>${timerEnd>Date.now()?'Stop timer':`Start ${t.minutes}:00 timed attempt`}</span></button><output id="arena-clock" aria-live="off"></output></div>`;
    let work = '';
    if (t.kind==='sql' || t.kind==='python') {
      const value = drafts[t.id] ?? t.starter;
      work = `<div class="code-workspace arena-code"><div class="editor-header"><span><span class="chip-dot"></span>${t.kind==='sql'?'query.sql':'solution.py'}</span><span>${t.kind==='sql'?'SQLite':'Python'} · runs in your browser</span></div>
        <label class="sr-only" for="arena-editor">Your ${t.kind==='sql'?'query':'code'}</label><textarea id="arena-editor" spellcheck="false" data-lang="${t.kind}" data-task="${t.id}">${esc(value)}</textarea>
        <div class="editor-toolbar"><button type="button" class="btn primary" id="arena-run">${icon('play',15)} Run</button><button type="button" class="btn dark" id="arena-check">${icon('check',15)} Check against hidden data</button><button type="button" class="btn plain" id="arena-reset">Reset</button><span id="arena-status" class="muted"></span></div>
        <div class="output-header"><span>Output and checks</span></div><pre id="arena-output" class="output ${lastRun[t.id]?.cls??''}">${esc(lastRun[t.id]?.text ?? `Run your ${t.kind==='sql'?'query':'code'} to see the result. Checks also replay it on a changed dataset.`)}</pre><div id="arena-table">${lastRun[t.id]?.table??''}</div></div>`;
    } else {
      work = `<form class="panel arena-fields" id="arena-fields">${(t.fields||[]).map(([label,,,unit],i)=>`<label><span>${esc(label)}</span><span class="arena-input"><input type="text" inputmode="decimal" data-field="${i}" autocomplete="off">${unit?`<small>${esc(unit)}</small>`:''}</span><output data-mark="${i}"></output></label>`).join('')}
        ${t.kind==='case'?`<fieldset class="arena-rubric"><legend>Score your answer against the rubric (tick what you actually covered)</legend>${t.rubric.map((x,i)=>`<label><input type="checkbox" data-rubric="${i}"><span>${esc(x)}</span></label>`).join('')}</fieldset>
          <label class="arena-notes"><span>Your answer notes (kept in this browser)</span><textarea data-task="${t.id}" id="arena-notes">${esc(drafts[t.id]??'')}</textarea></label>`:''}
        <div class="arena-actions"><button type="submit" class="btn primary">Check my answers</button><span id="arena-status" class="muted"></span></div></form>`;
    }
    return `<article class="arena-task" data-task="${t.id}" data-owner="${owner}" data-mock="${mock??''}">
      <header class="arena-task-head"><div><span class="arena-task-meta">${esc(t.level??'Mock part')} · ${t.minutes} min · ${kindLabel(t.kind)}${done?' · <b>Passed</b>':''}</span><h2>${esc(t.title)}</h2></div>${timerHtml}</header>
      <div class="panel arena-brief-text"><p>${text(t.brief)}</p>${files}</div>
      ${work}
      <details class="panel arena-solution" ${done?'open':''}><summary>${done?'Worked solution and interviewer follow-ups':'Stuck? Show the worked solution'}</summary>
        ${t.kind==='sql'?`<pre><code>${esc(t.expected)}</code></pre><p>${text(t.solution??'')}</p>`:t.kind==='python'?`<pre><code>${esc(t.solution)}</code></pre>`:`<p>${text(t.solution??'')}</p>`}
        ${t.followups?.length?`<h3>Follow-ups to prepare</h3><ul>${t.followups.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}</details></article>`;
  }

  // ---------- Mock loop ----------
  function mockView(route) {
    const m = mockById.get(route[2]);
    if (!m) return `<div class="panel"><h1>Mock loop not found</h1><a href="#arena">Back</a></div>`;
    const n = Math.min(m.parts.length, Math.max(0, Number(route[3])||0));
    const header = `<a class="back-link" href="#arena">← Interview Arena</a>
      <div class="chapter-head"><div><div class="eyebrow">Mock loop · ${esc(roles.find(r=>r.id===m.role)?.title??'')} · ${m.minutes} min</div><h1>${esc(m.title)}</h1><p>${esc(m.style)}</p></div></div>
      <nav class="arena-task-picker arena-mock-steps" aria-label="Loop parts"><a href="#arena/m/${m.id}" class="${n===0?'selected':''}"><span>${icon('flag',15)}</span><div><small>Start here</small><strong>Scenario and debrief</strong></div></a>
        ${m.parts.map((p,i)=>`<a href="#arena/m/${m.id}/${i+1}" class="${n===i+1?'selected':''}"><span>${mockPartDone(m.id,p.id)?icon('check',15):i+1}</span><div><small>${p.minutes} min · ${kindLabel(p.kind)}</small><strong>${esc(p.title.replace(/^Part \d+ · /,''))}</strong></div></a>`).join('')}</nav>`;
    if (n===0) return header + `<div class="arena-brief"><section class="panel"><h2>Scenario</h2><p class="arena-scenario">${esc(m.scenario)}</p><a class="btn primary" href="#arena/m/${m.id}/1">Start part 1 ${icon('arrow',16)}</a></section>
      <section class="panel"><h2>What the panel evaluates</h2><ul class="arena-signals">${m.evaluates.map(x=>`<li>${icon('check',15)}<span>${esc(x)}</span></li>`).join('')}</ul></section>
      <section class="panel"><h2>Common pitfalls</h2><ul class="arena-signals pitfalls">${m.pitfalls.map(x=>`<li>${icon('close',15)}<span>${esc(x)}</span></li>`).join('')}</ul></section>
      ${mockDone(m)?`<p class="notice success">Loop passed. Repeat it in a month without looking at the solutions.</p>`:''}</div>`;
    const p = m.parts[n-1];
    return header + taskView(p, {owner:m.id, done:mockPartDone(m.id,p.id), mock:m.id}) +
      (n<m.parts.length?`<div class="arena-actions"><a class="btn secondary" href="#arena/m/${m.id}/${n+1}">Next part ${icon('arrow',16)}</a></div>`:'');
  }

  function view(route) {
    if (route[1]==='s') return skillView(route);
    if (route[1]==='m') return mockView(route);
    return home(route);
  }

  // ---------- Grading ----------
  function markPassed(taskEl) {
    const id = taskEl.dataset.task, owner = taskEl.dataset.owner, mock = taskEl.dataset.mock;
    if (mock) { const r = mockRec(owner); r.t ??= {}; if (!r.t[id]) { r.t[id] = Date.now(); logActivity?.(); } }
    else { const r = rec(owner); r.t ??= {}; if (!r.t[id]) { r.t[id] = Date.now(); logActivity?.(); } }
    save();
  }
  const findTask = (id) => { for (const s of arenaSkills) { const t=s.tasks.find(x=>x.id===id); if(t) return t; } for (const m of mocks) { const t=m.parts.find(x=>x.id===id); if(t) return t; } return null; };
  const parseNum = v => { const x = String(v).replace(/[,\s¥$€%]/g,'').replace(/[−–]/g,'-'); return x===''||isNaN(Number(x)) ? null : Number(x); };

  function getWorker() {
    if (!worker) {
      worker = new Worker(new URL('./python-worker.js', import.meta.url), {type:'module'});
      worker.onmessage = e => handle(e.data);
      worker.onerror = () => { if (job) handle({id:job.id, ok:false, error:'The runtime could not load. Check your connection and try again.'}); worker?.terminate(); worker=null; };
    }
    return worker;
  }
  function run(grade) {
    const el = document.querySelector('.arena-task'), field = document.querySelector('#arena-editor');
    if (!el || !field || job) return;
    const t = findTask(el.dataset.task);
    job = {id:++jobId, grade, code:field.value, el};
    const out = document.querySelector('#arena-output'); out.className='output'; out.textContent = grade?'Running the checks on your data and a hidden changed dataset…':'Running…';
    document.querySelector('#arena-table').innerHTML='';
    for (const b of document.querySelectorAll('#arena-run,#arena-check')) b.disabled = true;
    job.timeout = setTimeout(()=>handle({id:job.id, ok:false, error:'Stopped after 120 seconds. Look for a loop that never ends.'}), 120000);
    getWorker().postMessage(t.kind==='sql'
      ? {id:job.id, exerciseId:t.id, language:'sql', code:field.value, setup:t.setup, expectedSQL:grade?t.expected:'', sqlVariant:grade?t.variant:'', grade}
      : {id:job.id, exerciseId:t.id, language:'python', code:field.value, setup:t.setup||'', tests:grade?t.tests:'', grade});
  }
  function handle(result) {
    if (!job || result.id!==job.id) return;
    if (result.type==='status') { const st=document.querySelector('#arena-status'); if(st) st.textContent=result.message; return; }
    clearTimeout(job.timeout);
    const current = job; job = null;
    for (const b of document.querySelectorAll('#arena-run,#arena-check')) b.disabled = false;
    const out = document.querySelector('#arena-output'); if (!out) return;
    const passed = result.ok && result.passed && current.grade && document.querySelector('#arena-editor')?.value===current.code;
    out.className = 'output ' + (result.ok ? 'ok' : 'error');
    const sc = result.score, pct = sc?.total ? Math.round(sc.passed/sc.total*100) : null;
    const detail = [...(result.failures??[]).map(f=>'• '+f), ...(result.notes??[]).map(n=>'ℹ '+n)].join('\n');
    const graded = pct===null ? (passed ? '✓ All checks passed.' : '× The checks did not pass.') : `${passed?'✓':'×'} ${sc.passed}/${sc.total} checks passed (${pct}%)${passed?', including the changed dataset. Your approach does not need to match the reference.':''}`;
    out.textContent = (result.output ? result.output + '\n\n' : '') + (!result.ok ? '× ' + result.error : !current.grade ? '✓ Ran. Use "Check against hidden data" to grade it.' : graded + (detail ? '\n' + detail : ''));
    if (current.grade && pct!==null && current.el.isConnected) { const r = current.el.dataset.mock ? mockRec(current.el.dataset.owner) : rec(current.el.dataset.owner); r.b ??= {}; if (pct > (r.b[current.el.dataset.task] ?? -1)) { r.b[current.el.dataset.task] = pct; save(); } }
    const st=document.querySelector('#arena-status'); if (st) st.textContent = result.ok ? 'Complete' : 'Needs attention';
    const tableHtml = result.table ? `<div class="table-scroll" tabindex="0"><table><thead><tr>${result.table.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${result.table.rows.slice(0,50).map(row=>`<tr>${row.map(v=>`<td>${v===null?'<em>NULL</em>':esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
    lastRun[current.el.dataset.task] = {text:out.textContent, cls:out.className.replace('output','').trim(), table:tableHtml};
    if (result.table) document.querySelector('#arena-table').innerHTML = `<div class="table-scroll" tabindex="0"><table><thead><tr>${result.table.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${result.table.rows.slice(0,50).map(row=>`<tr>${row.map(v=>`<td>${v===null?'<em>NULL</em>':esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (passed && current.el.isConnected) { markPassed(current.el); toast('Technical test passed.'); setTimeout(render, 900); }
  }

  function tick() {
    const clock = document.querySelector('#arena-clock');
    if (!clock) return;
    const left = Math.max(0, Math.round((timerEnd - Date.now())/1000));
    clock.textContent = timerEnd ? `${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}` : '';
    clock.classList.toggle('late', timerEnd>0 && left===0);
  }

  function bind(route) {
    destroyEditor?.(); destroyEditor = null;
    if (route[0]!=='arena') return;
    const quiz = document.querySelector('#arena-quiz');
    quiz?.addEventListener('submit', e => {
      e.preventDefault();
      const s = byId.get(quiz.dataset.skill);
      const answers = s.mcq.map((_,i)=>{ const c = quiz.querySelector(`input[name="q${i}"]:checked`); return c ? Number(c.value) : null; });
      if (answers.some(a=>a===null)) { toast('Answer every question before submitting.'); return; }
      const score = Math.round(answers.filter((a,i)=>a===s.mcq[i][2]).length / s.mcq.length * 100);
      const r = rec(s.id); if (score > (r.k ?? -1)) { r.k = score; } r.kAt = Date.now(); logActivity?.(); save();
      mcqResult = {id:s.id, answers, score}; render(); window.scrollTo({top:0});
    });
    document.querySelector('#arena-retake')?.addEventListener('click', () => { const id=quiz.dataset.skill; mcqResult=null; seeds[id]=(seeds[id]??1)+97; render(); });

    const prompts = document.querySelector('.arena-prompts');
    if (prompts) {
      const s = byId.get(prompts.dataset.skill), st = promptState[s.id];
      prompts.querySelectorAll('[data-reveal]').forEach(b => b.onclick = () => { st[Number(b.dataset.reveal)].open = true; render(); });
      prompts.querySelectorAll('[data-point]').forEach(c => c.onchange = () => { const [i,j]=c.dataset.point.split('-').map(Number); st[i].checks[j]=c.checked; });
      prompts.querySelectorAll('[data-say]').forEach(b => b.onclick = () => {
        let left = 120; const label = b.querySelector('span'); clearInterval(b._t);
        b._t = setInterval(()=>{ left--; label.textContent = left>0 ? `${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} left` : 'Time'; if(left<=0||!b.isConnected) clearInterval(b._t); }, 1000);
        label.textContent = '2:00 left';
      });
      document.querySelector('#arena-score')?.addEventListener('click', () => {
        const total = s.prompts.reduce((a,p)=>a+p[1].length,0), got = st.reduce((a,x)=>a+x.checks.filter(Boolean).length,0);
        const score = Math.round(got/total*100); const r = rec(s.id); if (score > (r.p ?? -1)) r.p = score; r.pAt = Date.now(); logActivity?.(); save();
        toast(`Self-score ${score}%. ${score>=PASS_P?'Interview criterion met.':`Aim for ${PASS_P}% before moving on.`}`); render();
      });
    }

    const taskEl = document.querySelector('.arena-task');
    if (taskEl) {
      const t = findTask(taskEl.dataset.task);
      taskEl.querySelectorAll('[data-file]').forEach(b => b.onclick = () => { const [name, body] = t.files[Number(b.dataset.file)]; download(name, body, 'text/csv'); });
      const tb = document.querySelector('#arena-timer');
      tb?.addEventListener('click', () => { if (timerEnd > Date.now()) { timerEnd = 0; clearInterval(timer); } else { timerEnd = Date.now() + Number(tb.dataset.minutes)*60000; clearInterval(timer); timer = setInterval(tick, 1000); } tb.querySelector('span').textContent = timerEnd ? 'Stop timer' : `Start ${tb.dataset.minutes}:00 timed attempt`; tick(); });
      tick();
      const field = document.querySelector('#arena-editor');
      if (field) {
        field.addEventListener('input', () => saveDraft(t.id, field.value));
        document.querySelector('#arena-run').onclick = () => run(false);
        document.querySelector('#arena-check').onclick = () => run(true);
        document.querySelector('#arena-reset').onclick = () => { field.value = t.starter; field.dispatchEvent(new Event('input')); };
        import('../src/code-editor.ts').then(({enhanceEditor}) => { if (field.isConnected) destroyEditor = enhanceEditor(field, field.dataset.lang, () => run(true)); }).catch(()=>{});
      }
      const form = document.querySelector('#arena-fields');
      form?.querySelector('#arena-notes')?.addEventListener('input', e => saveDraft(t.id, e.target.value));
      form?.addEventListener('submit', e => {
        e.preventDefault();
        let right = 0;
        (t.fields||[]).forEach(([label, answer, tol], i) => {
          const v = parseNum(form.querySelector(`[data-field="${i}"]`).value), ok = v!==null && Math.abs(v-answer) <= tol + 1e-9;
          if (ok) right++;
          const mark = form.querySelector(`[data-mark="${i}"]`); mark.className = ok?'ok':'bad'; mark.innerHTML = ok ? icon('check',15) : icon('close',15);
          mark.title = ok ? 'Correct' : 'Not yet';
        });
        const rubric = [...form.querySelectorAll('[data-rubric]')], ticked = rubric.filter(c=>c.checked).length;
        const rubricOk = !rubric.length || ticked >= Math.ceil(rubric.length*0.8);
        const fieldsOk = right === (t.fields||[]).length;
        const st = document.querySelector('#arena-status');
        st.textContent = `${right}/${(t.fields||[]).length} results correct` + (rubric.length ? ` · rubric ${ticked}/${rubric.length}` : '') + (fieldsOk && rubricOk ? ' · passed' : '');
        if (fieldsOk && rubricOk) { markPassed(taskEl); toast('Test passed. Read the worked solution and follow-ups.'); setTimeout(render, 900); }
        else if (!fieldsOk) st.textContent += ' · check the marked results';
        else st.textContent += ` · cover at least ${Math.ceil(rubric.length*0.8)} rubric points`;
      });
    }
  }

  const topics = [
    {title:'Interview Arena', href:'#arena', kind:'Workspace', keywords:'interview technical test mock loop readiness mind map milestone', icon:'trophy'},
    ...arenaSkills.map(s=>({title:'Arena: '+s.title, href:'#arena/s/'+s.id, kind:'Interview skill', keywords:s.cv+' '+(short[s.id]??''), icon:'trophy'})),
    ...mocks.map(m=>({title:'Mock loop: '+m.title, href:'#arena/m/'+m.id, kind:'Mock interview', keywords:m.style, icon:'flag'})),
  ];
  function summary() {
    const ready = arenaSkills.filter(s=>level(s)===3).length;
    return {ready, total:arenaSkills.length};
  }
  return {view, bind, topics, summary};
}
