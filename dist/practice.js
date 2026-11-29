import {correctAnswer,lessonPractice,competency} from './forge-library.js';

const levels=['Foundation','Applied','Stretch','Advanced','Senior'];
const types=[['lab','Coding labs'],['drill','Guided drills'],['workbench','Workbenches']];
const pageSize=18;
const normalize=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();

export function practiceActivities(chapters,modules,{chapterLabel,difficultyLabel,displayLabel}) {
  const coding=chapters.flatMap(chapter=>chapter.labs.map((lab,i)=>({
    id:lab.id,type:'lab',tool:{python:'Python',sql:'SQL',r:'R'}[lab.language],level:difficultyLabel(lab.difficulty),
    title:lab.title,topic:chapterLabel(chapter)+' · '+chapter.title,keywords:displayLabel(chapter.track),
    href:'#chapter/'+chapter.id+'/labs/'+(i+1),
    status:state=>state.labs[lab.id]?.passed?(state.labs[lab.id].assisted?'Passed with help':'Checks passed'):'',
  })));
  const applied=modules.flatMap(unit=>[
    ...lessonPractice(unit).map(({lesson,item})=>({
      id:unit.id+'-drill-'+lesson,type:'drill',tool:'Guided drill',level:unit.level,
      title:unit.lessons[lesson][0],topic:unit.title,keywords:unit.skills.join(' '),
      href:'#skill/'+unit.id+'/drill/'+(lesson+1),
      status:state=>correctAnswer(item,state.forge[unit.id]?.drills?.[lesson])?'Correct':'',
    })),
    {
      id:unit.id+'-workbench',type:'workbench',tool:'Workbench',level:unit.level,
      title:unit.title,topic:unit.lab[0],keywords:unit.skills.join(' '),
      href:'#skill/'+unit.id+'/lab',
      status:state=>competency(unit,state.forge[unit.id]).practical?'Evidence recorded':'',
    },
  ]);
  return [...coding,...applied].map(activity=>({
    ...activity,index:normalize([activity.title,activity.topic,activity.tool,activity.keywords,activity.level].join(' ')),
  }));
}

export function matchingActivities(activities,{q,type,level}) {
  const words=normalize(q).trim().split(/\s+/).filter(Boolean);
  return activities.filter(activity=>(!type||activity.type===type)&&(!level||activity.level===level)
    &&words.every(word=>activity.index.includes(word)));
}

export function createPracticeLibrary({activities,esc,icon,getState}){
  const filters={q:'',type:'',level:''};
  let limit=pageSize;
  const glyphs={lab:'code',drill:'target',workbench:'folder'};
  const select=(id,label,all,options,value)=>`<label class="practice-field" for="${id}"><span>${label}</span><select id="${id}" name="${id}"><option value="">${all}</option>${options.map(([key,text])=>`<option value="${esc(key)}" ${value===key?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
  function results(){
    const matches=matchingActivities(activities,filters);
    const state=getState();
    const visible=matches.slice(0,limit);
    const count=matches.length;
    if(!count)return {count,html:`<div class="empty-state practice-empty">${icon('search',23)}<h3>No matching activities</h3><p>Try a different search or clear the filters.</p><button class="btn secondary" type="button" data-reset-practice>Clear filters</button></div>`};
    const list=visible.map(activity=>{
      const status=activity.status(state);
      return `<li><a class="practice-row library-row" href="${activity.href}">
        <span class="practice-status ${status?'done':''}">${icon(status?'check':glyphs[activity.type],18)}</span>
        <span class="activity-copy"><strong>${esc(activity.title)}</strong><small>${esc(activity.topic)}</small></span>
        <span class="activity-meta"><span class="badge outline">${esc(activity.tool)}</span><span class="badge">${esc(activity.level)}</span>${status?`<span class="badge green">${esc(status)}</span>`:''}</span>
        <span class="activity-arrow">${icon('arrow',17)}</span>
      </a></li>`;
    }).join('');
    const more=visible.length<count?`<button id="practice-more" class="btn secondary" type="button">Show ${Math.min(pageSize,count-visible.length)} more ${icon('chevron',15)}</button>`:'';
    return {count,html:`<ul class="practice-list">${list}</ul><div class="library-more"><span>Showing ${visible.length} of ${count}</span>${more}</div>`};
  }
  const summary=count=>count+' '+(count===1?'activity':'activities')+' found';
  function view(){
    const found=results();
    const filtered=filters.q||filters.type||filters.level;
    return `<section class="practice-library" aria-labelledby="practice-heading">
      <div class="page-head"><div><h1 id="practice-heading">Practice library</h1><p>Run a coding lab, solve a guided drill, or build a deliverable in a workbench.</p></div></div>
      <form id="practice-filters" class="panel practice-filters" role="search" aria-label="Filter practice activities">
        <div class="practice-field"><label for="practice-search">Search activities</label><div class="practice-search">${icon('search',17)}<input id="practice-search" type="search" value="${esc(filters.q)}" placeholder="Try SQL joins, DAX, or variance"></div></div>
        ${select('practice-type','Activity type','All activities',types,filters.type)}
        ${select('practice-level','Difficulty','All levels',levels.map(level=>[level,level]),filters.level)}
      </form>
      <div class="library-summary"><p id="practice-count" role="status" aria-atomic="true">${summary(found.count)}</p><button id="practice-reset" type="button" class="btn plain" data-reset-practice ${filtered?'':'hidden'}>Clear filters</button></div>
      <div id="practice-results">${found.html}</div>
    </section>`;
  }
  function bind(){
    const form=document.querySelector('#practice-filters');
    if(!form)return;
    const search=form.querySelector('#practice-search');
    const type=form.querySelector('#practice-type');
    const level=form.querySelector('#practice-level');
    const reset=document.querySelector('#practice-reset');
    const body=document.querySelector('#practice-results');
    const update=()=>{
      const next=results();
      body.innerHTML=next.html;
      document.querySelector('#practice-count').textContent=summary(next.count);
      reset.hidden=!(filters.q||filters.type||filters.level);
    };
    form.onsubmit=event=>event.preventDefault();
    const updateFilters=()=>{
      Object.assign(filters,{q:search.value.trim(),type:type.value,level:level.value});
      limit=pageSize;
      update();
    };
    search.oninput=type.onchange=level.onchange=updateFilters;
    function clear(){
      search.value=type.value=level.value='';
      updateFilters();
      search.focus();
    }
    reset.onclick=clear;
    body.onclick=event=>{
      if(event.target.closest('[data-reset-practice]')){clear();return;}
      if(!event.target.closest('#practice-more'))return;
      const firstNew=limit;
      limit+=pageSize;
      update();
      body.querySelectorAll('.library-row')[firstNew]?.focus();
    };
  }
  return {view,bind};
}
