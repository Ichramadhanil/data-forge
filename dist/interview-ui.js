import {cases,knowledgeItems,knowledgeGrade,knowledgeChoiceOrder,passMark,getInterview,newInterview,workGrade,interviewStatus,parseInterviewCsv,outputTemplate,recordRecall,seedRecall,recallItem} from './interviews.js';
import {answerKey,rationale,correctAnswer} from './forge-library.js';

export function createInterviewUI({esc,badge,icon,save,render,toast,download,topics}){
 const byId=new Map(topics.map(topic=>[topic.id,topic]));
 const hub=topic=>topic.exam?'#chapter/'+topic.id+'/exam':'#skill/'+topic.id+'/exam';
 const lesson=(topic,index)=>topic.exam?'#chapter/'+topic.id+'/material/'+(index+1):'#skill/'+topic.id+'/learn/'+(index+1);
 const link=(topic,mode,step='')=>'#interview/'+topic.id+'/'+mode+(step===''?'':'/'+step);
 const questionStep=raw=>Math.max(1,Math.min(7,Number.parseInt(raw,10)||1));
 const $=s=>document.querySelector(s);
 const txt=(item,value)=>Array.isArray(item[1]) ? item[1][value]??'…' : value;
 const label=topic=>topic.exam?'Coding chapter':topic.level;
 function forms(item,response='',order){
  if(Array.isArray(item[1]))return `<fieldset class="answer-list"><legend class="sr-only">Choose one response</legend>${(order??item[1].map((_,i)=>i)).map((index,position)=>`<label class="answer-option"><input type="radio" name="answer" value="${index}" ${response===String(index)?'checked':''} required><span class="option-letter" aria-hidden="true">${'ABCD'[position]}</span><span>${esc(item[1][index])}</span></label>`).join('')}</fieldset>`;
  return `<label class="forge-number">Your answer<input type="text" name="answer" value="${esc(response)}" inputmode="decimal" autocomplete="off" maxlength="80" required></label>`;
 }
 function prompt(item){
  const [heading,...context]=item[0].split('\n\n');
  return `<h2 id="interview-question" tabindex="-1">${esc(heading)}</h2>${context.length?`<pre class="question-context">${esc(context.join('\n\n'))}</pre>`:''}`;
 }
 function overview(topic,state){
  const result=interviewStatus(state,topic);
  const entry=getInterview(state,topic.id);
  const workLabel=result.work.earlier?'Earlier pass · replay available':result.work.passed?'Passed':result.work.score!==null?'Review required':'Ready to start';
  return `<section class="panel interview-overview"><h2>Two independent assessments</h2><p>Pass knowledge and technical skills separately to pass this topic. Study the aligned lessons first, then work through an original interview case.</p>
   ${result.passed?`<p class="notice success">Topic passed · knowledge ${result.knowledge}% · skills ${result.work.score}%.</p>`:''}
   ${result.legacy||(!topic.exam&&state.forge[topic.id]?.attempts?.length)?'<p class="notice">Earlier attempts remain in your course history. The current assessment records the two results separately.</p>':''}
   <div class="interview-cards"><article><span class="eyebrow">KNOWLEDGE EXAM</span><h3>Explain and diagnose</h3><p>Six case questions about expected outputs, failure modes and decisions. Pass at 80% or above.</p><p class="interview-status">${result.knowledge===null?'Ready to start':'Best score '+result.knowledge+'%'}</p>
   <a class="btn primary" href="${link(topic,'knowledge')}">${entry.knowledgeDraft?'Resume exam':'Open knowledge exam'} ${icon('arrow',16)}</a></article>
   <article><span class="eyebrow">TECHNICAL SKILLS EXAM</span><h3>Build and verify</h3><p>${topic.exam?'Implement a runnable solution. Every automated correctness and boundary check must pass.':'Build a deliverable, pass at least four of five outputs including the critical check, and verify the result on a changed scenario.'}</p><p class="interview-status">${workLabel}</p>
   <a class="btn primary" href="${topic.exam?hub(topic)+'/technical':link(topic,'technical')}">Open skills exam ${icon('arrow',16)}</a></article></div></section>`;
 }
 function knowledge(topic,entry,route){
  const items=knowledgeItems(topic);
  const active=entry.knowledgeDraft;
  const score=entry.knowledgeLatest ? knowledgeGrade(topic,entry.knowledgeLatest):null;
  if(!active){
   return `<section class="panel forge-lesson interview-width"><h2>Knowledge exam</h2><p>Work through six cases. Expect to trace results and reason about a failure mode. A score of 80% requires at least five correct answers.</p>
    <button class="btn primary interview-fit" id="interview-start">${score?'Retake knowledge exam':'Start knowledge exam'}</button>
    ${score?`<p class="notice ${score.score>=passMark?'success':'danger'}" role="status">Latest score ${score.score}%. ${score.score>=passMark?'Knowledge passed.':'Review the missed cases and try again.'}</p>
    <div class="forge-review">${items.map(({item,lesson:idx},i)=>`<details><summary>Case ${i+1} · ${score.correct[i]?'Correct':'Review'}</summary>${prompt(item).replace(' id="interview-question" tabindex="-1"','')}
    <p>Your answer · ${esc(txt(item,entry.knowledgeLatest[i]))}</p><p>Expected · ${esc(txt(item,answerKey(item)))}</p><p>${esc(rationale(item))}</p><p><a href="${lesson(topic,idx)}">Revisit ${esc(topic.exam?topic.lessons[idx].title:topic.lessons[idx][0])}</a></p></details>`).join('')}</div>`:''}</section>`;
  }
  const step=route[3]?questionStep(route[3]):(active.findIndex(v=>!v)+1||7);
  const answered=active.filter(Boolean).length;
  return `<div class="forge-study forge-assessment"><nav class="forge-side-list" aria-label="Knowledge cases">${[...items,null].map((_,i)=>`<a href="${link(topic,'knowledge',i+1)}" ${step===i+1?'aria-current="step"':''}><span>${active[i]?'✓':i+1}</span>${i===6?'Review and submit':'Case '+(i+1)}</a>`).join('')}</nav>
   <section class="panel forge-lesson" aria-label="Knowledge exam case">${step===7?`<h2 id="interview-question" tabindex="-1">Review your responses</h2><p>${answered} of six cases answered.</p>
    <ul class="submit-checklist">${items.map(({item},i)=>`<li><a href="${link(topic,'knowledge',i+1)}">Case ${i+1}</a><span>${active[i]?esc(txt(item,active[i])):'Unanswered'}</span></li>`).join('')}</ul>
    <button class="btn primary interview-fit" id="interview-submit" ${answered!==6?'disabled':''}>Submit knowledge exam</button>`:
    `<div class="eyebrow">CASE ${step} OF 6</div>${prompt(items[step-1].item)}
    <form id="interview-answer">${forms(items[step-1].item,active[step-1],knowledgeChoiceOrder(items,entry.knowledgeRound)[step-1])}<button type="submit" class="btn primary">${step===6?'Review responses':'Next case'} ${icon('arrow',16)}</button></form>`}</section></div>`;
 }
 function technical(topic,entry){
  const spec=cases[topic.id], draft=entry.workDraft??{};
  const result=workGrade(spec,entry.workLatest,true);
  const [transferLesson,scenario,question,expectedTransfer,transferReason]=spec.transfer;
  return `<div class="forge-lab-grid"><article class="panel forge-lesson"><h2>Technical skills exam</h2><p>${esc(spec.brief)}</p>
   <h3>Work in ${esc(topic.lab[0])}</h3><p>Download the new fixture, build your deliverable and populate the template from its results. Save it as a comma-delimited CSV with five check rows.</p>
   <div class="actions"><button class="btn secondary" type="button" id="interview-template">${icon('download',16)} Answer template</button>${Object.keys(spec.files).map(name=>`<button class="btn secondary" type="button" data-case-file="${esc(name)}">${icon('download',16)} ${esc(name)}</button>`).join('')}</div>
   <h3>Acceptance checks</h3><ol>${spec.checks.map(([,caption],i)=>`<li>${esc(caption)}${i===4?' · critical':''}</li>`).join('')}</ol>
   <p>Pass four of five checks, including the critical check. Record evidence for the four artifact criteria and pass the changed-scenario check.</p>
   <div class="forge-example transfer-brief"><h3>Changed scenario</h3><p>${esc(scenario)}</p><p><strong>${esc(question)}</strong></p><a href="${lesson(topic,transferLesson)}">Review the method ${icon('arrow',14)}</a></div>
   <div class="lesson-links"><strong>Review the methods</strong>${topic.lessons.map(([title],i)=>`<a href="${lesson(topic,i)}">${esc(title)}</a>`).join('')}</div>
   ${entry.workLatest?`<section class="interview-result" aria-label="Latest technical result"><p class="notice ${result.passed?'success':'danger'}" role="status">Latest output score ${result.score}%. ${result.earlier?'Earlier technical pass recorded. A retake includes the changed scenario.':result.passed?'Technical skills passed.':'Review the checks and rerun the artifact.'}</p>
   ${result.transferCorrect===null?'':`<details class="transfer-feedback"><summary>${result.transferCorrect?'Correct':'Review'} · Changed scenario</summary><p>Your result · ${esc(entry.workLatest.transfer.answer)}</p><p>Expected · ${esc(expectedTransfer)}. ${esc(transferReason)}</p><a href="${lesson(topic,transferLesson)}">Review the underlying lesson</a></details>`}
   <div class="forge-review">${spec.checks.map(([,caption,expected,reason],i)=>`<details><summary>${result.correct[i]?'Correct':'Review'} · ${esc(caption)}</summary><p>Your output · ${esc(entry.workLatest.answers[i])}</p><p>Expected · ${esc(expected)}. ${esc(reason)}</p></details>`).join('')}</div></section>`:''}</article>
   <aside class="panel forge-lesson"><h2>Submit evidence</h2><p>The browser checks your output CSV. Review the native artifact with the criteria below yourself or with a reviewer. The artifact stays on your device, and this page records its file name and size with your notes.</p>
    <form id="technical-submit-form" class="interview-form"><label>Completed output CSV<input type="file" id="interview-csv" accept=".csv,text/csv"></label><span id="interview-csv-status" role="status">${draft.answers?'Five output rows ready.':'Select the filled output template.'}</span>
    <label>Native artifact or ZIP of source and run evidence<input type="file" id="interview-artifact"></label><span id="interview-artifact-status" role="status">${draft.artifact?esc(draft.artifact.name)+' · '+draft.artifact.size+' bytes':'Select your built artifact.'}</span>
    <label>Artifact review<select id="interview-reviewer"><option value="">Choose reviewer</option><option value="self" ${draft.reviewer==='self'?'selected':''}>Self-review</option><option value="peer" ${draft.reviewer==='peer'?'selected':''}>Peer review</option></select></label>
    ${spec.evidence.map((criterion,i)=>`<label for="interview-proof-${i}">${i+1}. ${esc(criterion)}<textarea id="interview-proof-${i}" data-proof="${i}" rows="2" maxlength="2400" placeholder="File location, observed result and how to reproduce it" required>${esc(draft.proofs?.[i]??'')}</textarea></label>`).join('')}
    <fieldset class="transfer-fields"><legend>Changed-scenario result</legend><label for="interview-transfer-answer">${esc(question)}<input id="interview-transfer-answer" type="text" inputmode="${typeof expectedTransfer==='number'?'decimal':'text'}" maxlength="80" required value="${esc(draft.transfer?.answer??'')}"></label>
    <label for="interview-transfer-proof">What changed, and how did you check it?<textarea id="interview-transfer-proof" rows="3" maxlength="2400" required placeholder="Name the input you changed, the command or steps you reran, and the output you inspected.">${esc(draft.transfer?.proof??'')}</textarea></label></fieldset>
    <button class="btn primary" type="submit" id="interview-grade">Grade technical submission</button><p id="interview-technical-error" role="status"></p></form></aside></div>`;
 }
 function recallQueue(state){
  const all=topics.filter(topic=>getInterview(state,topic.id).recall).sort((a,b)=>getInterview(state,a.id).recall.due-getInterview(state,b.id).recall.due);
  const due=all.filter(topic=>getInterview(state,topic.id).recall.due<=Date.now());
  const makeRows=list=>list.map(topic=>`<a class="forge-unit-row" href="${link(topic,'recall')}"><strong>${esc(topic.title)}</strong><span>${getInterview(state,topic.id).recall.due<=Date.now()?'Due now':new Date(getInterview(state,topic.id).recall.due).toLocaleDateString('en-US')} ${icon('arrow',15)}</span></a>`).join('');
  return `<div class="page-head"><div><h1>Retrieval review</h1><p>Recall an answer before opening your notes. Reviewed topics return after 1, 3, 7, 14 and 30 days as retrieval improves. A missed answer brings the topic back sooner.</p></div></div>
    <section class="panel forge-lesson"><h2>Due now · ${due.length}</h2>${due.length?makeRows(due):'<p>There are no due topics. Submit a knowledge exam or choose a topic in the skill map to start.</p>'}</section>
    ${all.length?`<section class="panel forge-lesson interview-spaced"><h2>All review topics</h2>${makeRows(all)}</section>`:''}`;
 }
 function recallCard(topic,entry){
  const card=recallItem(topic,entry);
  if(!card)return `<section class="panel forge-lesson"><h2>Recall the input contract</h2><p>Before reopening an example, explain the result for a normal input and an edge case from memory. Check both predictions by running a chapter lab. Submit a knowledge attempt to review missed cases here.</p><a href="#chapter/${topic.id}/labs">Open coding practice</a></section>`;
  const {item,lesson:idx}=card;
  return `<section class="panel forge-lesson interview-width"><h2>Retrieve and explain</h2><p>Predict the result first. Explain which input or assumption would change the result, then check your reasoning.</p>
    ${prompt(item)}<form id="interview-recall">${forms(item)}<button class="btn primary" type="submit">Check recall</button></form>
    <p id="interview-recall-result" role="status"></p><a href="${lesson(topic,idx)}">Review the underlying lesson</a></section>`;
 }
 function view(route,state){
  if(route[0]==='review')return recallQueue(state);
  const topic=byId.get(route[1]);
  if(!topic)return '<section class="panel"><h1>Topic unavailable</h1><a href="#skills">Open skill map</a></section>';
  const mode=route[2];
  const entry=getInterview(state,topic.id);
  const page=mode==='technical'&&!topic.exam?technical(topic,entry):mode==='recall'?recallCard(topic,entry):knowledge(topic,entry,route);
  return `<a class="back-link" href="${hub(topic)}">← Assessments</a><div class="chapter-head"><div class="eyebrow">${esc(label(topic).toUpperCase())}</div><h1>${esc(topic.title)}</h1>
    <div class="chapter-badges"><a href="${hub(topic)}">Both exams</a><a href="${link(topic,'recall')}">Retrieval review</a></div></div>${page}`;
 }
 function readAnswer(form){return String(new FormData(form).get('answer')??'').trim().slice(0,80);}
 function bind(route,state){
  const topic=byId.get(route[1]);
  if(route[0]!=='interview'||!topic)return;
  const entry=newInterview(state,topic.id);
  $('#interview-start')?.addEventListener('click',()=>{
   entry.knowledgeRound=((entry.knowledgeRound??-1)+1)%1000000;
   entry.knowledgeDraft=Array(6).fill('');save();
   const url=link(topic,'knowledge',1);if(location.hash===url)render();else location.hash=url;
  });
  const form=$('#interview-answer');
  if(form){
   const step=route[3]?questionStep(route[3]):(entry.knowledgeDraft.findIndex(v=>!v)+1||7);
   form.addEventListener('input',()=>{entry.knowledgeDraft[step-1]=readAnswer(form);save();});
   form.addEventListener('submit',event=>{
    event.preventDefault();
    const answer=readAnswer(form);if(!answer)return;
    entry.knowledgeDraft[step-1]=answer;save();location.hash=link(topic,'knowledge',step+1);
   });
  }
  $('#interview-submit')?.addEventListener('click',()=>{
   if(!entry.knowledgeDraft?.every(Boolean))return;
   const attempt=entry.knowledgeDraft;
   const grade=knowledgeGrade(topic,attempt);
   const best=entry.knowledgeBest?knowledgeGrade(topic,entry.knowledgeBest).score:-1;
   entry.knowledgeLatest=attempt;
   if(grade.score>=best){entry.knowledgeBest=attempt;entry.knowledgeBestScore=grade.score;}
   delete entry.knowledgeDraft;
   entry.knowledgeAt=Date.now();
   if(grade.score<passMark)recordRecall(entry,false);else seedRecall(entry);
   save();location.hash=link(topic,'knowledge');toast(grade.score>=passMark?'Knowledge exam passed.':'Knowledge attempt saved.');
  });
  $('#interview-recall')?.addEventListener('submit',event=>{
   event.preventDefault();const form=event.currentTarget;
   const {item}=recallItem(topic,entry);
   const response=readAnswer(form);if(!response)return;
   const correct=correctAnswer(item,response);
   recordRecall(entry,correct);save();
   $('#interview-recall-result').textContent=(correct?'Correct. ':'Review. ')+rationale(item)+' Next review '+new Date(entry.recall.due).toLocaleDateString('en-US')+'.';
   for(const control of form.elements)control.disabled=true;
  });
  const technicalForm=$('#technical-submit-form');
  if(!technicalForm)return;
  const spec=cases[topic.id];
  $('#interview-template').onclick=()=>download(topic.id+'-outputs.csv',outputTemplate(spec),'text/csv');
  for(const button of document.querySelectorAll('[data-case-file]'))button.onclick=()=>download(button.dataset.caseFile,spec.files[button.dataset.caseFile]);
  const draft=entry.workDraft??={};
  draft.proofs??=Array(spec.evidence.length).fill('');
  const status=()=>$('#interview-technical-error');
  let csvChoice=0;
  $('#interview-csv').onchange=async event=>{
   const request=++csvChoice;
   const file=event.target.files[0];if(!file)return;
   delete draft.answers;save();
   try{
    if(file.size>32768)throw Error('Use the five-row CSV template.');
    const answers=parseInterviewCsv(await file.text(),spec);
    if(request!==csvChoice||!event.target.isConnected)return;
    draft.answers=answers;save();if(event.target.isConnected)$('#interview-csv-status').textContent='Five output rows ready.';
   }catch(error){if(request===csvChoice&&event.target.isConnected)$('#interview-csv-status').textContent=error.message;}
  };
  $('#interview-artifact').onchange=event=>{
   const file=event.target.files[0];if(!file)return;
   if(!file.size){delete draft.artifact;save();$('#interview-artifact-status').textContent='Select a nonempty artifact.';return;}
   draft.artifact={name:file.name.slice(0,250),size:file.size};
   save();$('#interview-artifact-status').textContent=draft.artifact.name+' · '+file.size+' bytes';
  };
  $('#interview-reviewer').onchange=event=>{draft.reviewer=event.target.value;save();};
  for(const input of document.querySelectorAll('[data-proof]'))input.oninput=event=>{draft.proofs[Number(input.dataset.proof)]=event.target.value;save();};
  const transferAnswer=$('#interview-transfer-answer'),transferProof=$('#interview-transfer-proof');
  transferAnswer.oninput=transferProof.oninput=()=>{
   draft.transfer={answer:transferAnswer.value,proof:transferProof.value};save();
  };
  technicalForm.onsubmit=event=>{
   event.preventDefault();
   const transfer={answer:transferAnswer.value.trim(),proof:transferProof.value.trim()};
   if(!draft.answers||!draft.artifact||!draft.reviewer||draft.proofs.some(proof=>!proof.trim())||!transfer.answer||!transfer.proof){
    status().textContent='Add the output CSV, artifact, reviewer, evidence notes, and changed-scenario result.';return;
   }
   const attempt={answers:draft.answers.slice(),artifact:{...draft.artifact},proofs:draft.proofs.slice(),reviewer:draft.reviewer,transfer,at:Date.now()};
   const result=workGrade(spec,attempt);
   entry.workLatest=attempt;
   const best=workGrade(spec,entry.workBest);
   if(result.passed&&(!best.passed||result.score>=best.score))entry.workBest=attempt;
   delete entry.workDraft;
   save();render();const feedback=$('.interview-result');feedback?.setAttribute('tabindex','-1');feedback?.focus();
   toast(result.passed?'Technical skills exam passed.':'Technical submission graded.');
  };
 }
 return {overview,view,bind,status:interviewStatus};
}
