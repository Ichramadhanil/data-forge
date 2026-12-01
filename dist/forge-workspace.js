import {tracks, modules, levels, lessonPractice, correctAnswer, gradeSkill, competency, rationale} from './forge-library.js';

import {interviewStatus,newInterview,passMark,seedRecall} from './interviews.js';
import {createSkillAtlas} from './skill-atlas.js';
import {pips,logActivity} from '../src/studio.ts';

const byId = Object.fromEntries(modules.map(unit => [unit.id, unit]));
const findTrack = id => tracks.find(track => track.id === id);
const tabs = [['learn','Lessons','book'],['drill','Drills','target'],['lab','Workbench','code'],['exam','Assessments','check']];
const currentEntry = (state, unit) => state.forge[unit.id] ?? {};
const stats = state => {
  const results = modules.map(unit => interviewStatus(state,unit));
  return {passed:results.filter(result => result.knowledge>=passMark).length, practical:results.filter(result => result.work.passed).length, complete:results.filter(result => result.passed).length};
};
const getUnit = id => Object.hasOwn(byId,id) ? byId[id] : null;
const titleLink = (unit,tab = 'learn', step = '') => '#skill/' + unit.id + '/' + tab + (step === '' ? '' : '/' + (step + 1));
const boundedStep = (raw, max) => Math.min(max - 1, Math.max(0, Number.parseInt(raw,10) - 1 || 0));

export function createForgeWorkspace({esc, icon, badge, save, render, download, interviews, workspace, chapterLink}) {
  const levelClass = level => level.toLowerCase();
  const progressMark = (unit,state) => {
    const result = interviewStatus(state,unit);
    return result.passed ? badge('Both exams passed','green') : result.knowledge >= passMark ? badge('Knowledge passed','green') : result.work.passed ? badge('Skills passed','green') : '';
  };

  const atlas=createSkillAtlas({esc,icon,titleLink,unitRow});
  function unitRow(unit,state) {
    const track=findTrack(unit.track);
    const skills=unit.skills.slice(0,2).join(' · ');
    const more=unit.skills.length-2;
    return `<a class="forge-unit-row" data-branch="${track.id}" href="${titleLink(unit)}">
      <div class="atlas-unit-info"><span class="atlas-track-icon">${icon(track.icon,17)}</span><div><h3>${esc(unit.title)}</h3><p>${esc(skills)}${more>0?' · +'+more:''}</p></div></div>
      <div class="forge-unit-meta">${badge(unit.level,'forge-level '+levelClass(unit.level))}${(r=>pips(r.knowledge!==null&&r.knowledge>=passMark,r.work.passed))(interviewStatus(state,unit))}${icon('chevron',17)}</div></a>`;
  }
  function home(state) {
    return `${workspace.overview()}
    <section class="forge-home-section"><div class="forge-section-heading"><h2>Choose a skill area</h2><a href="#audit">View coverage ${icon('arrow',16)}</a></div>
    <div class="forge-track-grid">${tracks.map(track => {
      const list = modules.filter(unit => unit.track === track.id);
      return `<a class="forge-track-card" data-branch="${track.id}" href="#track/${track.id}"><span class="atlas-track-icon">${icon(track.icon,22)}</span><div><h3>${esc(track.title)}</h3><p>${esc(track.description)}</p></div><div class="forge-card-foot"><span>${list.length} modules</span>${icon('arrow',18)}</div></a>`;
    }).join('')}</div></section>
    <section class="panel forge-core"><div><h2>Python, SQL, R and machine learning</h2><p>Build coding fluency in the original curriculum. Run code in the browser and apply it to portfolio projects.</p></div><div class="actions"><a href="#roadmap" class="btn secondary">Coding curriculum</a><a href="#projects" class="btn secondary">Portfolio projects</a></div></section>`;
  }
  function trackView(track,state) {
    const list = modules.filter(unit => unit.track === track.id).sort((a,b) => levels.indexOf(a.level) - levels.indexOf(b.level));
    const complete = list.filter(unit => interviewStatus(state,unit).passed).length;
    return `<a class="back-link" href="#skills">← Skill map</a><div class="page-head"><div><div class="eyebrow">Skill area</div><h1>${esc(track.title)}</h1><p>${esc(track.description)}</p></div>${badge(complete + ' / ' + list.length + ' complete','green')}</div>
      <div class="forge-unit-list">${list.map(unit=>unitRow(unit,state)).join('')}</div>
      <section class="panel forge-sources"><h2>Reference documentation</h2><ul>${track.references.map(([label,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${esc(label)}</a></li>`).join('')}</ul></section>`;
  }
  function lessonView(unit, entry, step) {
    const [title, content, example] = unit.lessons[step];
    return `<div class="forge-study"><nav aria-label="Lessons" class="forge-side-list">${unit.lessons.map(([label],i)=>
      `<a href="${titleLink(unit,'learn',i)}" ${i===step?'aria-current="step"':''}><span>${entry.read?.includes(i)?'✓':i+1}</span>${esc(label)}</a>`).join('')}</nav>
      <article class="panel forge-lesson"><div class="eyebrow">Lesson ${step+1} of ${unit.lessons.length}</div><h2>${esc(title)}</h2><p>${esc(content)}</p>
      <div class="forge-example"><h3>Worked example</h3><p>${esc(example)}</p></div>
      <div class="actions"><button class="btn secondary" id="forge-mark-read" ${entry.read?.includes(step)?'disabled':''}>${entry.read?.includes(step)?'Completed':'Mark lesson complete'}</button>
       <a class="btn primary" href="${titleLink(unit,'drill',step)}">Try this skill ${icon('arrow',16)}</a></div>
       ${unit.core?.length?`<details class="forge-reference"><summary>Hands-on coding prerequisites and examples</summary><div class="lesson-links">${unit.core.map(chapterLink).join('')}</div></details>`:''}
      </article></div>`;
  }
  const questionForm = (item,response='') => Array.isArray(item[1])
    ? `<fieldset class="answer-list"><legend class="sr-only">Choose one answer</legend>${item[1].map((option,i) => `<label class="answer-option"><input type="radio" name="answer" value="${i}" ${response===String(i)?'checked':''} required><span class="option-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${esc(option)}</span></label>`).join('')}</fieldset>`
    : `<label class="forge-number">Your answer<input name="answer" type="text" inputmode="decimal" placeholder="Enter a number" value="${esc(response)}" autocomplete="off" maxlength="80" required></label>`;
  function drillView(unit,entry,step) {
    const {item,lesson} = lessonPractice(unit)[step];
    const response = entry.drills?.[step] ?? '';
    const wasCorrect = correctAnswer(item,response);
    const next = step === unit.lessons.length-1 ? titleLink(unit,'lab') : titleLink(unit,'learn',step+1);
    return `<div class="forge-study"><nav aria-label="Practice cases" class="forge-side-list">${unit.lessons.map(([label],i)=>
      `<a href="${titleLink(unit,'drill',i)}" ${i===step?'aria-current="step"':''}><span>${correctAnswer(unit.lessons[i][3],entry.drills?.[i])?'✓':i+1}</span>${esc(label)}</a>`).join('')}</nav>
      <section class="panel forge-lesson"><div class="eyebrow">Guided drill ${step+1}</div><h2 id="forge-question" tabindex="-1">${esc(item[0])}</h2>
      <form id="forge-drill">${questionForm(item,response)}<button class="btn primary" type="submit">Check answer</button></form>
      ${response?`<p class="notice ${wasCorrect?'success':'danger'}" role="status"><strong>${wasCorrect?'Correct.':'Review this method.'}</strong> ${esc(rationale(item))}</p>`:''}
      <div class="actions"><a class="btn secondary" href="${titleLink(unit,'learn',lesson)}">Review lesson</a><a class="btn secondary" href="${next}">${step===unit.lessons.length-1?'Open workbench':'Next lesson'} ${icon('arrow',16)}</a></div></section></div>`;
  }
  function workbench(unit,entry) {
    const [tool,brief,steps,checks,files] = unit.lab;
    return `<div class="forge-lab-grid"><article class="panel forge-lesson">
      <div class="eyebrow">Practical workbench</div><h2>Build the deliverable</h2><p>${esc(brief)}</p>
      <h3>Tools</h3><p>${esc(tool)}</p>
      <h3>Build sequence</h3><p>Before opening the checks, predict a control total and a boundary. Run the actual tool with the starter files, then change one input and explain which result should move.</p><ol>${steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>
      <div class="lesson-links"><strong>Use the methods from this module</strong>${unit.lessons.map(([title],i)=>`<a href="${titleLink(unit,'learn',i)}">${esc(title)}</a>`).join('')}</div>
      <h3>Starter files</h3><div class="actions forge-files"><button class="btn primary" id="forge-brief">${icon('download',17)} Download brief</button>
       ${Object.keys(files).map(name=>`<button class="btn secondary" data-forge-file="${esc(name)}">${icon('download',16)} ${esc(name)}</button>`).join('')}</div>
      </article><aside class="panel forge-lesson"><h2>Verify your work</h2><p>Compare your result against each check. Record how you produced it and how you tested a changed input. These checks are self-reviewed.</p>
      <details class="forge-expected"><summary>Open acceptance checks</summary><div class="forge-checklist">${checks.map((check,i)=>`<label><input type="checkbox" data-forge-check="${i}" ${entry.checks?.includes(i)?'checked':''}><span>${esc(check)}</span></label>`).join('')}</div></details>
      <label for="forge-evidence">Evidence and verification notes</label><textarea id="forge-evidence" maxlength="10000" rows="6" placeholder="Output, comparison, edge case and how to reproduce it…">${esc(entry.evidence??'')}</textarea>
      <div class="actions"><button class="btn secondary" id="forge-export-evidence">Download evidence</button><a class="btn primary" href="${titleLink(unit,'exam')}">Open both exams</a></div>
      <p id="forge-lab-status" class="muted" aria-live="polite">${competency(unit,entry).practical?'Practical evidence recorded.':'Evidence saves here as you work.'}</p></aside></div>`;
  }
  function skill(route,state) {
    const unit = getUnit(route[1]);
    if (!unit) return '<section class="panel"><h1>Module unavailable</h1><p><a href="#skills">Return to the skill map</a></p></section>';
    const tab = tabs.some(([id])=>id===route[2]) ? route[2] : 'learn';
    const entry = currentEntry(state,unit);
    const track = findTrack(unit.track);
    const step = boundedStep(route[3],unit.lessons.length);
    const tabBody = {learn:lessonView, drill:drillView, lab:workbench};
    const result=interviewStatus(state,unit);
    const reads=entry.read?.length??0;
    const drilled=lessonPractice(unit).filter(({item},i)=>correctAnswer(item,entry.drills?.[i])).length;
    const built=competency(unit,entry).practical;
    const passes=Number(result.knowledge>=passMark)+Number(result.work.passed);
    const milestone={
      learn:[reads===unit.lessons.length,reads+' / '+unit.lessons.length+' read'],
      drill:[drilled===unit.lessons.length,drilled+' / '+unit.lessons.length+' correct'],
      lab:[built,built?'Evidence recorded':'Hands-on practice'],
      exam:[passes===2,passes+' / 2 passed'],
    };
    return `<a class="back-link" href="#track/${track.id}">← ${esc(track.title)}</a>
      <div class="chapter-head chapter-intro"><div class="chapter-context"><div class="eyebrow">${esc(unit.level)}</div><h1>${esc(unit.title)}</h1><p>${esc(unit.skills.join(' · '))}</p>${progressMark(unit,state)}</div><div class="chapter-bookmark">${workspace.bookmarkButton(unit.id)}</div></div>
      <nav aria-label="Module learning path"><ol class="forge-route-steps">${tabs.map(([id,title,glyph])=>{
        const [done,detail]=milestone[id];
        return `<li><a href="${titleLink(unit,id)}" ${tab===id?'aria-current="page"':''}><span class="step-glyph ${done?'done':''}">${icon(done?'check':glyph,15)}</span><span><span class="step-label">${title}</span><small>${detail}</small></span></a></li>`;
      }).join('')}</ol></nav>
      ${tab==='exam'?interviews.overview(unit,state)+earlierAttempts(unit,entry):tabBody[tab](unit,entry,step)}`;
  }
  function bind(route,state) {
    const $ = selector => document.querySelector(selector);
    const $$ = selector => [...document.querySelectorAll(selector)];
    if (route[0] === 'skills') { atlas.bind(route,state); return; }
    if (route[0] !== 'skill') return;
    const unit = getUnit(route[1]);
    if (!unit) return;
    const tab = tabs.some(([id])=>id===route[2]) ? route[2] : 'learn';
    const entry = state.forge[unit.id] ??= {};
    const step = boundedStep(route[3],unit.lessons.length);
    if (state.lastSkill !== unit.id || state.lastSkillTab !== tab || state.lastSkillStep !== step) {
      state.lastSkill = unit.id;
      state.lastSkillTab = tab;
      state.lastSkillStep = step;
      save();
    }
    const val = form => String(new FormData(form).get('answer')??'').trim().slice(0,80);
    $('#forge-mark-read')?.addEventListener('click', () => { if(!entry.read?.includes(step))logActivity(state); entry.read = [...new Set([...(entry.read??[]),step])]; save(); render(); });
    $('#forge-drill')?.addEventListener('submit',event => {
      event.preventDefault();
      const answer = val(event.currentTarget);
      if (!answer) return;
      entry.drills ??= {};
      entry.drills[step] = answer;
      seedRecall(newInterview(state,unit.id));
      save();
      render();
      $('#forge-question')?.focus({preventScroll:true});
    });
    function updateLab() {
      save();
      $('#forge-lab-status').textContent = competency(unit,entry).practical?'Practical evidence recorded.':'Evidence saves here as you work.';
    }
    $('#forge-evidence')?.addEventListener('input',event => { entry.evidence=event.target.value; updateLab(); });
    $$('[data-forge-check]').forEach(input => input.addEventListener('change',event => {
      const index = Number(event.target.dataset.forgeCheck);
      const checks = new Set(entry.checks??[]);
      if (event.target.checked) checks.add(index); else checks.delete(index);
      entry.checks = [...checks];
      updateLab();
    }));
    const [tool,brief,steps,checks,files] = unit.lab;
    $$('[data-forge-file]').forEach(button => button.addEventListener('click', () => {
      const name = button.dataset.forgeFile;
      if (Object.hasOwn(files,name)) download(name,files[name]);
    }));
    $('#forge-brief')?.addEventListener('click', () => download(unit.id+'-brief.md',`# ${unit.title}\n\n${brief}\n\nTools: ${tool}\n\n## Procedure\n${steps.map((s,i)=>`${i+1}. ${s}`).join('\n')}\n\n## Acceptance checks\n${checks.map(s=>'- '+s).join('\n')}\n`));
    $('#forge-export-evidence')?.addEventListener('click', () => download(unit.id+'-evidence.md',`# ${unit.title}\n\nSelf-reviewed evidence\n\n${checks.map((s,i)=>`- [${entry.checks?.includes(i)?'x':' '}] ${s}`).join('\n')}\n\n${entry.evidence??''}\n`));
  }
  function earlierAttempts(unit,entry) {
    const history=entry.attempts??[];
    return history.length?`<details class="panel interview-spaced"><summary>Earlier knowledge-only attempts</summary><p>Recorded scores · ${history.map(answer=>gradeSkill(unit,answer).score+'%').join(' · ')}</p></details>`:'';
  }
  function progress(state) {
    const count = stats(state);
    const started = modules.filter(unit => {
      const entry = state.forge[unit.id];
      return !!state.interviews[unit.id]?.knowledgeLatest || !!state.interviews[unit.id]?.workLatest || (entry && (entry.active || entry.attempts?.length || entry.read?.length || entry.checks?.length || entry.evidence?.trim() || Object.keys(entry.drills??{}).length));
    });
    return `<section class="panel forge-progress"><h2>Technical skills</h2>
      <div class="exam-metrics"><div><strong>${count.passed}/${modules.length}</strong><span>Knowledge exams passed</span></div><div><strong>${count.practical}/${modules.length}</strong><span>Technical skills exams passed</span></div><div><strong>${count.complete}/${modules.length}</strong><span>Modules with both</span></div></div>
      ${started.length?`<details class="atlas-progress-log"><summary>Module activity · ${started.length}</summary><div class="forge-unit-list">${started.map(unit=>unitRow(unit,state)).join('')}</div></details>`:'<p>Module activity appears as you work through the lessons and exams.</p>'}<a href="#skills">Open the skill map</a></section>`;
  }
  function view(route,state) {
    if (route[0] === 'skills') return atlas.catalogue(route,state);
    if (route[0] === 'track') {
      const track = findTrack(route[1]);
      return track ? trackView(track,state) : atlas.catalogue(route,state);
    }
    if (route[0] === 'skill') return skill(route,state);
    return home(state);
  }
  return {view,bind,progress};
}
