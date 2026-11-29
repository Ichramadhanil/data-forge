import {tracks,modules,levels,rolePaths} from './forge-library.js';
import {interviewStatus,passMark} from './interviews.js';

const branches = [
  {id:'analytics', short:'Data analytics', side:1, row:1},
  {id:'finance', short:'FP&A & costing', side:1, row:2},
  {id:'delivery', short:'PMO & lean', side:1, row:3},
  {id:'reporting', short:'Excel & BI', side:3, row:1},
  {id:'automation', short:'Software & AI', side:3, row:2},
  {id:'engineering', short:'Engineering', side:3, row:3},
];

const trackOf = new Map(tracks.map(track=>[track.id,track]));
const unitOf = new Map(modules.map(module=>[module.id,module]));
const stageOrder = new Map(levels.map((level,index)=>[level,index]));

function counts(units,state) {
  let both=0, one=0;
  for (const unit of units) {
    const result=interviewStatus(state,unit);
    if (result.passed) both++;
    else if (result.knowledge>=passMark || result.work.passed) one++;
  }
  return {total:units.length,both,one};
}

function progressLabel({total,both,one}) {
  return `${both} passed both exams, ${one} passed one exam, ${total-both-one} with neither exam passed`;
}

const percentage = (count,total)=>total ? count/total*100 : 0;

export function masteryRing(both,total) {
  return `<div class="atlas-ring" style="--fill:${percentage(both,total)}%" role="img" aria-label="${both} of ${total} topics with both exams passed"><div><strong>${both}</strong><span>of ${total}</span></div></div>`;
}

const rank = units=>[...units].sort((a,b)=>stageOrder.get(a.level)-stageOrder.get(b.level));

export function createSkillAtlas({esc,icon,titleLink,unitRow}) {
  let display='map', selected='analytics', query='', level='';
  const getRole = route => rolePaths.find(role=>role.id===route[1]);
  function filtered(role) {
    const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const available=role?role.skills.map(id=>unitOf.get(id)):modules;
    return available.filter(unit=>(!level || unit.level===level)
      && words.every(word=>[unit.title,trackOf.get(unit.track).title,...unit.skills].join(' ').toLowerCase().includes(word)));
  }

  function edge(branch, active) {
    const left=branch.side===1;
    const endX=left?133:597, endY=55+(branch.row-1)*110;
    const fromX=left?322:408;
    const bendX=left?227:503;
    return `<path data-branch="${branch.id}" class="${active?'atlas-edge-current':''}" d="M ${fromX} 165 C ${bendX} 165 ${bendX} ${endY} ${endX} ${endY}" />`;
  }

  function inspector(track,units,state) {
    const summary=counts(units,state);
    return `<section class="atlas-inspector" data-branch="${track.id}" aria-labelledby="atlas-inspector-title">
      <div class="atlas-inspector-top">
        <span class="atlas-track-icon">${icon(track.icon,20)}</span>
        <div><h2 id="atlas-inspector-title">${esc(track.title)}</h2><p>${esc(track.description)}</p></div>
      </div>
      <div class="atlas-inspector-progress"><span>${summary.both} of ${summary.total} complete</span><progress aria-label="Modules with both exams passed" max="${summary.total || 1}" value="${summary.both}"></progress></div>
      ${units.length?`<ul class="atlas-module-links">${rank(units).map(unit=>{
        const result=interviewStatus(state,unit);
        const progress=result.passed?' · Both exams passed':result.knowledge>=passMark || result.work.passed?' · One exam passed':'';
        return `<li><a href="${titleLink(unit)}"><span><strong>${esc(unit.title)}</strong><small>${esc(unit.level)}${progress}</small></span>${icon(result.passed?'check':'chevron',16)}</a></li>`;
      }).join('')}</ul>`:`<p class="atlas-empty-note">No modules match this branch and the current filters.</p>`}
    </section>`;
  }

  function map(units,state) {
    const forTrack = id=>units.filter(unit=>unit.track===id);
    const track=trackOf.get(selected);
    const branchCount=branches.filter(branch=>forTrack(branch.id).length).length;
    return `<div class="atlas-board">
      <section class="atlas-network" aria-labelledby="atlas-network-title">
        <div class="atlas-network-head"><div><h2 id="atlas-network-title">Competency network</h2><p>Select a branch to explore its modules.</p></div><span>${branchCount} disciplines</span></div>
        <div class="atlas-geometry">
          <svg class="atlas-links" viewBox="0 0 730 330" preserveAspectRatio="none" aria-hidden="true">${branches.map(branch=>edge(branch,branch.id===selected)).join('')}</svg>
          <div class="atlas-hub"><span class="atlas-hub-mark">${icon('layers',23)}</span><span>Data Forge</span><small>${units.length} modules</small></div>
          ${branches.map(branch=>{
            const list=forTrack(branch.id), current=branch.id===selected;
            return `<button type="button" class="atlas-node" style="--col:${branch.side};--row:${branch.row}" data-branch="${branch.id}" data-atlas-node="${branch.id}" aria-pressed="${current}" ${list.length===0?'data-empty=""':''}>
              <span class="atlas-track-icon">${icon(trackOf.get(branch.id).icon,19)}</span>
              <span class="atlas-node-text"><strong>${esc(branch.short)}</strong><small>${list.length} ${list.length===1?'module':'modules'}</small></span>
              ${icon('chevron',15)}
            </button>`;
          }).join('')}
        </div>
      </section>
      ${inspector(track,forTrack(track.id),state)}
    </div>`;
  }

  function list(units,state) {
    if(!units.length) return `<section class="panel atlas-empty"><h2>No matching modules</h2><button class="btn secondary" type="button" data-atlas-clear>Clear filters</button></section>`;
    return `<div class="atlas-list-view">${levels.map(level=>{
      const items=units.filter(unit=>unit.level===level);
      if(!items.length)return '';
      return `<section class="atlas-level-group"><header><h2>${esc(level)}</h2><span>${items.length}</span></header><div class="forge-unit-list">${items.map(unit=>unitRow(unit,state)).join('')}</div></section>`;
    }).join('')}</div>`;
  }

  function results(units,state) {
    if (display==='list') return list(units,state);
    if (!units.length) return list(units,state);
    if (!units.some(unit=>unit.track===selected)) selected=units[0].track;
    return map(units,state);
  }

  function catalogue(route,state) {
    const role=getRole(route);
    const units=filtered(role);
    return `<section class="atlas-page" aria-labelledby="atlas-title">
      <div class="atlas-page-title">
        <div><h1 id="atlas-title">Skill map</h1><p>Find the competencies from your CVs and open their lessons, practice and exams.</p></div>
        <a class="btn atlas-coverage-link" href="#audit">${icon('target',17)} CV coverage ${icon('arrow',15)}</a>
      </div>
      <nav class="atlas-roles" aria-label="Role paths">${[{id:'',title:'All skills'},...rolePaths].map(path=>
         `<a href="#skills${path.id?'/'+path.id:''}" ${path.id===(role?.id??'')?'aria-current="page"':''}>${esc(path.title)}</a>`).join('')}</nav>
      <div class="atlas-toolbar">
        <div class="atlas-filters">
          <label class="atlas-search"><span class="sr-only">Search skills</span>${icon('search',17)}<input id="forge-search" type="search" placeholder="Search skills, e.g. DAX or pytest" value="${esc(query)}"></label>
          <label class="atlas-select"><span class="sr-only">Filter by level</span><select id="forge-level"><option value="">All levels</option>${levels.map(name=>`<option ${name===level?'selected':''}>${esc(name)}</option>`).join('')}</select></label>
        </div>
        <div class="atlas-view-options">
          <span class="atlas-match-count" id="atlas-count" aria-live="polite">${units.length} ${units.length===1?'module':'modules'}</span>
          <div class="atlas-switch" role="group" aria-label="Skill map view">
            <button type="button" data-atlas-view="map" aria-pressed="${display==='map'}">${icon('network',17)} Map</button>
            <button type="button" data-atlas-view="list" aria-pressed="${display==='list'}">${icon('list',17)} List</button>
          </div>
        </div>
      </div>
      <div id="forge-skill-results">${results(units,state)}</div>
      <aside class="atlas-related"><a href="#roadmap">${icon('code',18)} Coding curriculum ${icon('arrow',15)}</a><a href="#progress">${icon('chart',18)} My progress ${icon('arrow',15)}</a></aside>
    </section>`;
  }

  function bind(route,state) {
    if (route[0]!=='skills') return;
    const search=document.querySelector('#forge-search');
    const selector=document.querySelector('#forge-level');
    const region=document.querySelector('#forge-skill-results');
    const role=getRole(route);
    const switches=[...document.querySelectorAll('[data-atlas-view]')];
    function refresh() {
      const units=filtered(role);
      region.innerHTML=results(units,state);
      document.querySelector('#atlas-count').textContent=units.length+(units.length===1?' module':' modules');
      for (const button of switches)button.setAttribute('aria-pressed',String(button.dataset.atlasView===display));
    }
    search.oninput=()=>{query=search.value;refresh();};
    selector.onchange=()=>{level=selector.value;refresh();};
    for (const button of switches)button.onclick=()=>{display=button.dataset.atlasView;refresh();};
    region.onclick=event=>{
      const target=event.target.closest('[data-atlas-node],[data-atlas-clear]');
      if(!target)return;
      if(Object.hasOwn(target.dataset,'atlasClear')){
        query='';level='';search.value='';selector.value='';refresh();search.focus();return;
      }
      const id=target.dataset.atlasNode;
      selected=id;
      // A branch without hits can still be inspected without clearing the active filters.
      const units=filtered(role);
      region.innerHTML=map(units,state);
      region.querySelector('[data-atlas-node="'+id+'"]')?.focus({preventScroll:true});
    };
  }
  return {catalogue,bind};
}

export function masteryChart(state,esc,icon) {
  const total=counts(modules,state);
  return `<section class="panel mastery-panel" aria-labelledby="atlas-mastery-title">
    <header><h2 id="atlas-mastery-title">Progress by discipline</h2><a class="text-link" href="#skills">Open map ${icon('arrow',16)}</a></header>
    <div class="mastery-split">
      <div class="mastery-summary">
        ${masteryRing(total.both,total.total)}
        <p>Topics with both exams passed</p>
        <ul class="mastery-legend"><li><i class="segment-both"></i> Both exams</li><li><i class="segment-one"></i> One exam</li><li><i class="segment-open"></i> Neither</li></ul>
      </div>
      <ul class="mastery-bars">${tracks.map(track=>{
        const metric=counts(modules.filter(unit=>unit.track===track.id),state);
        return `<li>
          <a href="#track/${track.id}" class="mastery-bar-caption" data-branch="${track.id}"><span><i></i>${esc(track.title)} ${icon('chevron',13)}</span><strong>${metric.both}/${metric.total}</strong></a>
          <div class="mastery-bar" role="img" aria-label="${progressLabel(metric)}">
            <span class="segment-both" style="width:${percentage(metric.both,metric.total)}%"></span>
            <span class="segment-one" style="width:${percentage(metric.one,metric.total)}%"></span>
          </div>
        </li>`;
      }).join('')}</ul>
    </div>
  </section>`;
}

export function focusChart(state,esc) {
  const dayNames = new Intl.DateTimeFormat('en',{weekday:'short'});
  const fullDates = new Intl.DateTimeFormat('en',{month:'short',day:'numeric'});
  const days = Array.from({length:7},(_,index)=>{
    const date=new Date();
    date.setDate(date.getDate()-6+index);
    const year=date.getFullYear(), month=String(date.getMonth()+1).padStart(2,'0'), day=String(date.getDate()).padStart(2,'0');
    const key=`${year}-${month}-${day}`;
    const seconds=state.sessions.filter(session=>session.date===key).reduce((sum,session)=>sum+session.seconds,0);
    return {date,minutes:Math.round(seconds/60),seconds};
  });
  const max = Math.max(1,...days.map(day=>day.seconds));
  const total = Math.round(days.reduce((sum,day)=>sum+day.seconds,0)/60);
  return `<section class="panel activity-panel" aria-labelledby="atlas-focus-title">
    <div class="activity-header"><div><h2 id="atlas-focus-title">Focus activity</h2><p>Last seven days</p></div><div class="activity-total"><strong>${total}</strong><span>min</span></div></div>
    <ol class="activity-columns" aria-label="Daily focus minutes">${days.map(({date,minutes,seconds})=>{
      const label=fullDates.format(date)+' · '+minutes+' min';
      return `<li title="${esc(label)}"><span class="sr-only">${esc(label)}</span><div class="activity-lane" aria-hidden="true"><span style="--height:${seconds/max*100}%"></span></div><small aria-hidden="true">${dayNames.format(date)}</small></li>`;
    }).join('')}</ol>
    ${days.every(day=>day.seconds===0)?'<p class="activity-empty">Start the focus timer to record a session.</p>':''}
  </section>`;
}
