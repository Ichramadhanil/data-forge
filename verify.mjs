import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chaptersA } from './dist/curriculum-a.js';
import { chaptersB } from './dist/curriculum-b.js';
import { chaptersC } from './dist/curriculum-c.js';
import { beginnerA } from './dist/beginner-a.js';
import { beginnerB } from './dist/beginner-b.js';
import { beginnerC } from './dist/beginner-c.js';
import { modules, tracks, levels, rolePaths, lessonPractice, examItems, answerKey, rationale, correctAnswer, gradeSkill, competency } from './dist/forge-library.js';
import { projects } from './dist/projects.js';
import { auditRows } from './dist/coverage-audit.js';
import { cases, interviewStatus, knowledgeItems, knowledgeGrade, parseInterviewCsv,
  outputTemplate, workGrade, knowledgeChoiceOrder, recordRecall, seedRecall, recallItem } from './dist/interviews.js';
import { sqlTransfer } from './dist/sql-transfer.js';
import { pythonPracticeCheck } from './dist/python-transfer.js';
import { rTransfer } from './dist/r-transfer.js';
import { practiceActivities, matchingActivities } from './dist/practice.js';
import {
  VERSION, emptyState, isPassed, unlocked, readyForExam,
  gradeExam, makeSequence, validateImport, ASSESSMENT_REVISION, archiveOlderExamDrafts
} from './dist/core.js';

// These checks express learner-visible contracts: complete content, evidence-based
// progression, mandatory code competency, lossless backups, and a self-paced path.
const chapters = [...chaptersA, ...chaptersB, ...chaptersC].sort((a, b) => a.order - b.order);
const starterChapters = [...beginnerA, ...beginnerB, ...beginnerC];
const allChapters = [...starterChapters, ...chapters];
const exercises = allChapters.flatMap(chapter => [
  ...chapter.labs.map(exercise => ({ ...exercise, chapterId: chapter.id, isExam: false })),
  { ...chapter.exam.challenge, chapterId: chapter.id, isExam: true }
]);
if (process.argv.includes('--export-exercises')) {
  await writeFile(new URL('./exercises.json', import.meta.url), JSON.stringify(exercises, null, 2) + '\n', 'utf8');
}

function text(value, label) {
  assert.equal(typeof value, 'string', label + ' must be text');
  assert.ok(value.trim(), label + ' must not be empty');
}
const ids = new Set();
function unique(id) {
  text(id, 'ID');
  assert.ok(!ids.has(id), 'Duplicate ID: ' + id);
  ids.add(id);
}

assert.equal(chapters.length, 24, 'The complete course must contain 24 chapters');
assert.equal(starterChapters.length, 5, 'The starter path must contain five chapters');
assert.deepEqual(starterChapters.map(c => c.id), ['b01','b02','b03','b04','b05']);
assert.ok(starterChapters.every(c => c.order < chapters[0].order), 'Starter chapters must precede Chapter 1');
chapters.forEach((chapter, index) => {
  assert.equal(chapter.id, 'c' + String(index + 1).padStart(2, '0'), 'Core chapter IDs must remain stable');
  assert.equal(chapter.order, index + 1, 'Core chapter order must remain contiguous');
});
allChapters.forEach(chapter => {
  unique(chapter.id);
  for (const field of ['title', 'summary', 'track', 'level']) text(chapter[field], chapter.id + '.' + field);
  assert.ok(['Pemula', 'Menengah', 'Lanjut'].includes(chapter.level), chapter.id + ': unknown level');
  assert.ok(Array.isArray(chapter.objectives) && chapter.objectives.length >= 3, chapter.id + ': missing learning objectives');
  chapter.objectives.forEach((objective, i) => text(objective, chapter.id + '.objective' + i));
  assert.equal(chapter.lessons.length, 3, chapter.id + ': three lessons required');
  chapter.lessons.forEach((lesson, i) => {
    text(lesson.title, chapter.id + '.lesson' + i + '.title');
    text(lesson.body, chapter.id + '.lesson' + i + '.body');
    assert.ok(lesson.body.replace(/<[^>]*>/g, '').length >= 200, chapter.id + ': lesson must contain teaching material');
  });
  const stages=['Dasar','Menengah','Tantangan',...(chapter.id==='c10'?['Tantangan']:[])];
  assert.deepEqual(chapter.labs.map(lab => lab.difficulty),stages,chapter.id + ': labs must increase in difficulty');
  chapter.labs.forEach((lab, i) => assert.equal(lab.id, chapter.id + '-l' + (i + 1)));
  assert.equal(chapter.exam.challenge.id, chapter.id + '-exam');
  for (const exercise of [...chapter.labs, chapter.exam.challenge]) {
    unique(exercise.id);
    assert.ok(['python', 'sql', 'r'].includes(exercise.language), exercise.id + ': unsupported runtime');
    for (const field of ['title', 'prompt', 'starter', 'solution', 'hint', 'explanation']) text(exercise[field], exercise.id + '.' + field);
    assert.equal(typeof exercise.setup, 'string', exercise.id + ': setup must be explicit');
    if (exercise.language === 'sql') {
      text(exercise.expectedSQL, exercise.id + '.expectedSQL');
      assert.ok(exercise.setup.includes('conn.'), exercise.id + ': SQL dataset setup missing');
    } else {
      text(exercise.tests, exercise.id + '.tests');
      assert.ok(exercise.tests.includes(exercise.language === 'r' ? 'stopifnot' : 'assert'), exercise.id + ': executable grading assertions required');
    }
  }
  assert.equal(chapter.exam.questions.length, 5, chapter.id + ': five concept questions required');
  const validLessonNumbers = (numbers, label) => {
    assert.ok(Array.isArray(numbers) && numbers.length > 0, label + ': missing lesson coverage');
    assert.ok(numbers.every(n => Number.isInteger(n) && n >= 1 && n <= chapter.lessons.length), label + ': reference must stay within the chapter');
    assert.equal(new Set(numbers).size, numbers.length, label + ': duplicate lesson references');
  };
  assert.equal(chapter.alignment?.labs?.length, chapter.labs.length, chapter.id + ': map each lab');
  assert.equal(chapter.alignment?.questions?.length, chapter.exam.questions.length, chapter.id + ': map each exam question');
  chapter.alignment.labs.forEach((numbers, i) => validLessonNumbers(numbers, chapter.labs[i].id));
  chapter.alignment.questions.forEach((numbers, i) => validLessonNumbers(numbers, chapter.id + '-question-' + (i + 1)));
  validLessonNumbers(chapter.alignment.exam, chapter.exam.challenge.id);
  chapter.exam.questions.forEach((question, i) => {
    const label = chapter.id + '.question' + i;
    text(question.question, label);
    text(question.explanation, label + '.explanation');
    assert.equal(question.options.length, 4, label + ': four alternatives required');
    assert.equal(new Set(question.options).size, 4, label + ': alternatives must be distinct');
    question.options.forEach(option => text(option, label + '.option'));
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4, label + ': invalid answer key');
  });
  assert.ok(Array.isArray(chapter.resources) && chapter.resources.length > 0, chapter.id + ': official references required');
  chapter.resources.forEach(resource => {
    text(resource.title, chapter.id + '.resource.title');
    const url = new URL(resource.url);
    assert.equal(url.protocol, 'https:', chapter.id + ': reference must use HTTPS');
    assert.ok(!url.username && !url.password, chapter.id + ': reference URL must not contain credentials');
  });
});
assert.equal(exercises.length,117,'88 practice labs and 29 coding assessments required');
assert.equal(allChapters.reduce((n, c) => n + c.exam.questions.length, 0), 145);
assert.equal(allChapters.reduce((n, c) => n + c.lessons.length, 0), 87);

// A fresh learner cannot unlock assessment by only reading, by running a lab,
// or by having a high old score without an actual passing result.
const first = chapters[0], second = chapters[1], third = chapters[2];
let state = emptyState();
assert.equal(state.version, VERSION);
assert.equal(unlocked(state, first, chapters), true);
assert.equal(unlocked(state, second, chapters), false);
assert.equal(readyForExam(state, first), false);
assert.equal(isPassed(state, first.id), false);

first.lessons.forEach((_, i) => { state.read[first.id + '-' + i] = true; });
assert.equal(readyForExam(state, first), false, 'Reading alone is insufficient');
first.labs.forEach(lab => { state.labs[lab.id] = { passed: true }; });
assert.equal(readyForExam(state, first), true);
for (let i = 0; i < first.lessons.length; i++) {
  const withoutLesson = structuredClone(state);
  delete withoutLesson.read[first.id + '-' + i];
  assert.equal(readyForExam(withoutLesson, first), false, 'Every lesson must be acknowledged');
}
for (const lab of first.labs) {
  const withoutPass = structuredClone(state);
  withoutPass.labs[lab.id] = { passed: false, output: 'Code ran without an exception' };
  assert.equal(readyForExam(withoutPass, first), false, 'Execution is not equivalent to passing a lab');
}
state.exams[first.id] = { best: 100, passed: false };
assert.equal(unlocked(state, second, chapters), false, 'Score alone cannot bypass passing evidence');
state.exams[first.id].passed = true;
assert.equal(isPassed(state, first.id), true);
assert.equal(unlocked(state, second, chapters), true);
assert.equal(unlocked(state, third, chapters), false, 'Passing chapter 1 must not skip chapter 2');

// The promised 80/100 pass rule also requires successful hands-on code.
// With five 12-point questions, four correct plus code = 88; three = 76.
const questions = first.exam.questions;
const correctAnswers = questions.map(question => question.answer);
assert.deepEqual(gradeExam(questions, correctAnswers, false), { correct: 5, score: 60, passed: false });
assert.deepEqual(gradeExam(questions, [], true), { correct: 0, score: 40, passed: false });
const fourCorrect = [...correctAnswers];
fourCorrect[4] = (fourCorrect[4] + 1) % 4;
assert.deepEqual(gradeExam(questions, fourCorrect, true), { correct: 4, score: 88, passed: true });
const threeCorrect = [...fourCorrect];
threeCorrect[3] = (threeCorrect[3] + 1) % 4;
assert.deepEqual(gradeExam(questions, threeCorrect, true), { correct: 3, score: 76, passed: false });
assert.deepEqual(gradeExam(questions, correctAnswers, true), { correct: 5, score: 100, passed: true });
assert.equal(gradeExam(questions, correctAnswers.map(String), true).passed, false, 'Imported string answers must not count as selected options');

// Projects follow their prerequisite without a dated schedule.
assert.equal(projects.length, 4);
const sequence = makeSequence(chapters, projects);
assert.equal(sequence.length, chapters.length + projects.length);
for (const project of projects) {
  unique(project.id);
  const index = sequence.findIndex(item => item.id === project.id);
  assert.equal(sequence[index - 1].id, chapters.find(chapter => chapter.order === project.after).id);
}

const modulesById = new Map(modules.map(module => [module.id,module]));
assert.equal(modulesById.size, modules.length);
for (const path of rolePaths) assert.ok(path.skills.every(id=>modulesById.has(id)));
for (const track of tracks) {
  const units = modules.filter(module=>module.track===track.id);
  assert.ok(units.some(module=>module.level==='Foundation'));
  assert.ok(units.some(module=>module.level==='Senior'));
}
for (const module of modules) {
  unique(module.id);
  assert.ok(tracks.some(track=>track.id===module.track));
  assert.ok(levels.includes(module.level));
  assert.ok(module.skills.length>=3);
  assert.ok((module.core??[]).every(id=>allChapters.some(chapter=>chapter.id===id)));
  assert.equal(module.lessons.length,3);
  const practices=lessonPractice(module), exam=examItems(module);
  assert.equal(practices.length,3);
  assert.equal(exam.length,5);
  for (const [title,method,example] of module.lessons) {
    text(title,module.id); text(method,module.id); text(example,module.id);
  }
  const prompts=new Set();
  for (const {item,lesson} of [...practices,...exam]) {
    assert.ok(Number.isInteger(lesson) && module.lessons[lesson]);
    text(item[0],module.id);
    assert.ok(!prompts.has(item[0]), module.id+': repeated prompt');
    prompts.add(item[0]);
    text(rationale(item),module.id);
    if (Array.isArray(item[1])) assert.ok(Object.hasOwn(item[1],answerKey(item)));
    else assert.ok(Number.isFinite(answerKey(item)) && Object.is(item[1],answerKey(item)));
    assert.ok(correctAnswer(item,String(answerKey(item))));
    assert.equal(correctAnswer(item,''),false);
  }
  const valid=exam.map(({item})=>String(answerKey(item)));
  assert.equal(gradeSkill(module,valid).score,100);
  const oneWrong=valid.with(0,'-invalid-');
  const twoWrong=oneWrong.with(1,'-invalid-');
  assert.equal(gradeSkill(module,oneWrong).score,80);
  assert.equal(gradeSkill(module,twoWrong).score,60);
  const [tool,brief,steps,checks,files]=module.lab;
  text(tool,module.id); text(brief,module.id);
  assert.equal(steps.length,3);
  assert.equal(checks.length,4);
  [...steps,...checks,...Object.values(files)].forEach(value=>text(value,module.id));
  assert.ok(Object.keys(files).length>0);
  assert.equal(competency(module,{attempts:[valid]}).complete,false);
  assert.equal(competency(module,{attempts:[oneWrong],checks:[0,1,2,3],evidence:'Measured control'}).complete,true);
  assert.equal(competency(module,{attempts:[twoWrong],checks:[0,1,2,3],evidence:'Measured control'}).complete,false);
}
assert.equal(correctAnswer(['Enter percent',1.5],'1,5%'),true);

// The coverage matrix links to the same independently graded topic objects as the UI.
const topics = [...allChapters,...modules];
const audited = new Set(auditRows.map(row=>row.id));
assert.ok(auditRows.every(row=>topics.some(topic=>topic.id===row.id)));
assert.equal(Object.keys(cases).length,modules.length);
assert.ok(modules.every(unit=>audited.has(unit.id)));
assert.ok(exercises.filter(exercise=>exercise.language==='sql').every(exercise=>sqlTransfer(exercise.id)));
assert.equal(exercises.filter(exercise=>pythonPracticeCheck(exercise.id).variants.length>0).length,15);
assert.equal(pythonPracticeCheck('b01-l1').stdout,'Orders loaded');
assert.equal(exercises.filter(exercise=>rTransfer(exercise.id)).length,7);
const library=practiceActivities(allChapters,modules,{chapterLabel:c=>c.id,displayLabel:t=>t,difficultyLabel:t=>t});
assert.equal(library.length,204);
assert.equal(new Set(library.map(item=>item.href)).size,library.length);
assert.equal(matchingActivities(library,{q:'dax',type:'drill',level:''}).length>=3,true);
assert.equal(matchingActivities(library,{q:'',type:'workbench',level:''}).length,29);

// Verify the capstone control tables from independent item and shipment inputs.
function rowsIn(csv){
  const [header,...rows]=csv.trim().split('\n').map(line=>line.split(','));
  return rows.map(row=>Object.fromEntries(header.map((name,i)=>[name,row[i]])));
}
const capstone=modules.find(unit=>unit.id==='freight-capstone');
for(const files of [capstone.lab[4],cases[capstone.id].files]){
  const items=rowsIn(files['items.csv']);
  const shipments=rowsIn(files['shipments.csv']);
  const history=rowsIn(files['historical-freight.csv']);
  for(const control of rowsIn(files['group-controls.csv'])){
    const current=shipments.filter(row=>row.group_id===control.group_id);
    let covered=0,excess=0;
    for(const shipment of current){
      const matched=history.filter(row=>row.seller===shipment.seller&&row.lane===shipment.lane).map(row=>Number(row.freight)).sort((a,b)=>a-b);
      if(!matched.length)continue;
      const middle=Math.floor(matched.length/2);
      const median=(matched[middle]+matched[Math.floor((matched.length-1)/2)])/2;
      covered+=Number(shipment.freight);
      excess+=Math.max(0,Number(shipment.freight)-median);
    }
    assert.equal(items.filter(row=>row.group_id===control.group_id).reduce((n,row)=>n+Number(row.gmv),0),Number(control.gmv));
    assert.equal(current.reduce((n,row)=>n+Number(row.freight),0),Number(control.freight));
    assert.equal(covered,Number(control.covered??control.benchmarked_spend));
    assert.equal(excess,Number(control.above_benchmark??control.above_bench));
  }
}
const current = emptyState(), now=86400000;
for(const topic of topics){
  const items=knowledgeItems(topic);
  assert.equal(items.length,6,topic.id);
  assert.ok(items.every(({lesson,item})=>topic.lessons[lesson]&&item[0]&&rationale(item)));
  const key=items.map(({item})=>String(answerKey(item)));
  for(const [i,order] of knowledgeChoiceOrder(items).entries()){
    if(!order)continue;
    assert.deepEqual([...order].sort(),items[i].item[1].map((_,j)=>j));
    assert.notDeepEqual(knowledgeChoiceOrder(items,1)[i],order);
  }
  assert.equal(knowledgeGrade(topic,key).score,100);
  assert.equal(knowledgeGrade(topic,key.with(0,'wrong')).score,83);
  assert.equal(knowledgeGrade(topic,key.with(0,'wrong').with(1,'bad')).score,67);
  const entry=current.interviews[topic.id]={knowledgeBest:key,knowledgeBestScore:100,knowledgeLatest:key,knowledgeAt:now};
  seedRecall(entry,now);
  assert.ok(recallItem(topic,entry));
  assert.equal(interviewStatus(current,topic).passed,false);
  if(topic.exam){
    entry.codingPassedAt=now;
  }else{
    const spec=cases[topic.id];
    assert.equal(spec.checks.length,5);
    assert.equal(spec.evidence.length,4);
    assert.equal(new Set(spec.checks.map(check=>check[0])).size,5);
    assert.ok(Object.keys(spec.files).length);
    const rows=spec.checks.map(([key,,value])=>key+','+JSON.stringify(String(value)));
    const csv='\uFEFFcheck,value\r\n'+rows.reverse().join('\r\n')+'\r\n';
    const answers=parseInterviewCsv(csv,spec);
    assert.deepEqual(answers,spec.checks.map(([, ,answer])=>String(answer)));
    assert.throws(()=>parseInterviewCsv(outputTemplate(spec),spec));
    assert.throws(()=>parseInterviewCsv(csv+'\n'+rows[0],spec));
    const [replayLesson,scenario,question,expected,reason]=spec.transfer;
    assert.ok(topic.lessons[replayLesson],topic.id+' replay must link to a lesson');
    [scenario,question,reason].forEach(value=>text(value,topic.id+' transfer scenario'));
    const baseline={answers,artifact:{name:'synthetic-work.zip',size:200},reviewer:'self',proofs:spec.evidence,at:now};
    assert.equal(workGrade(spec,baseline).passed,false,'New submissions require changed-scenario evidence');
    assert.equal(workGrade(spec,baseline,true).earlier,true,'Earlier passes remain in history');
    const attempt={...baseline,transfer:{answer:String(expected),proof:'Rerun completed with a changed input.'}};
    assert.equal(workGrade(spec,attempt).score,100);
    assert.equal(workGrade(spec,attempt).passed,true);
    assert.equal(workGrade(spec,{...attempt,transfer:{...attempt.transfer,answer:'wrong'}}).passed,false);
    assert.equal(workGrade(spec,{...attempt,transfer:{...attempt.transfer,proof:'   '}}).passed,false);
    assert.equal(workGrade(spec,{...attempt,answers:answers.with(0,'Wrong value')}).passed,true);
    assert.equal(workGrade(spec,{...attempt,answers:answers.with(4,'Wrong value')}).passed,false,'The critical check is mandatory');
    assert.equal(workGrade(spec,{...attempt,proofs:[]}).passed,false);
    assert.equal(workGrade(spec,{...attempt,artifact:null}).passed,false);
    entry.workBest=attempt;
    entry.workLatest=attempt;
  }
  assert.equal(interviewStatus(current,topic).passed,true,topic.id);
}
const queue=current.interviews[topics[0].id];
assert.equal(queue.recall.due,2*now);
recordRecall(queue,true,now);
assert.equal(queue.recall.due,2*now);
recordRecall(queue,true,2*now);
assert.equal(queue.recall.due,5*now);
recordRecall(queue,false,5*now);
assert.equal(queue.recall.due,6*now);
assert.deepEqual(validateImport(JSON.parse(JSON.stringify(current))).interviews,current.interviews);
const badInterview=structuredClone(current);
badInterview.interviews.c01.knowledgeBest=['0'];
assert.throws(()=>validateImport(badInterview), /Invalid backup/);
const badReplay=structuredClone(current);
badReplay.interviews['power-bi'].workBest.transfer.answer='';
assert.throws(()=>validateImport(badReplay),/Invalid backup/);

// Export/import must preserve actual work while rejecting malformed containers.
const progress = emptyState();
const sampleUnit=modules[0];
progress.lastSkill=sampleUnit.id;
progress.lastSkillTab='exam';
progress.lastSkillStep=3;
progress.bookmarks=['b01',sampleUnit.id];
progress.resumeRoute='#skill/'+sampleUnit.id+'/learn/1';
progress.forge[sampleUnit.id]={read:[0,2],drills:{0:'2'},checks:[0,1],evidence:'Check batch A.',active:['2','','','',''],attempts:[examItems(sampleUnit).map(({item})=>String(answerKey(item)))]};
assert.deepEqual(validateImport(progress).forge,progress.forge);
assert.equal(validateImport(progress).lastSkillStep,3);
const malformedSkills=structuredClone(progress);
malformedSkills.forge[sampleUnit.id].active=['2'];
assert.throws(()=>validateImport(malformedSkills),/Invalid backup/);
const legacy=structuredClone(progress);
delete legacy.forge;
delete legacy.bookmarks;
delete legacy.resumeRoute;
assert.deepEqual(validateImport(legacy).forge,{});
assert.deepEqual(validateImport(legacy).bookmarks,[]);
assert.equal(validateImport(legacy).resumeRoute,undefined);
assert.deepEqual(validateImport({...progress,bookmarks:['b01','b01']}).bookmarks,['b01']);
assert.throws(()=>validateImport({...progress,bookmarks:['../b01']}),/Invalid backup/);
assert.throws(()=>validateImport({...progress,resumeRoute:'https://example.com'}),/Invalid backup/);

progress.startDate = '2026-10-30';
progress.read['c01-0'] = true;
progress.labs['c01-l1'] = { passed: true, at: 100 };
progress.code['c01-l1'] = 'revenue = 175 * 6\nprint(revenue)';
progress.notes.c01 = 'Catatan pribadi: grain dan margin.';
progress.exams.c01 = { passed: true, best: 88, attempts: [{ correct: 4, score: 88, passed: true, codePassed: true, answers: [0, 1, 2, 3, 0], at: 100 }] };
progress.projects.p01 = { ratings: [4, 3, 4, 3, 4], url: 'https://example.com/portfolio', memo: 'Bukti validasi KPI' };
progress.sessions.push({ date: '2026-10-30', seconds: 480 * 60 });
progress.review.push({ id: 'c01-l2', at: 100 });
assert.deepEqual(validateImport(JSON.parse(JSON.stringify(progress))), progress, 'A valid backup must retain code, notes, and history');
assert.equal(Object.hasOwn(validateImport({ ...progress, unexpectedField: 'ignore' }), 'unexpectedField'), false, 'Unknown top-level fields must not enter app state');
for (const bad of [null, 1, 'text', [], {}, { ...progress, version: VERSION + 1 }]) {
  assert.throws(() => validateImport(bad), 'Malformed or incompatible backup must be rejected');
}
for (const key of ['read', 'labs', 'code', 'exams', 'notes', 'projects']) {
  for (const invalid of [null, [], 'bad', 1]) {
    assert.throws(() => validateImport({ ...progress, [key]: invalid }), 'Invalid backup container ' + key + ' must be rejected');
  }
}
for (const key of ['sessions', 'review']) {
  assert.throws(() => validateImport({ ...progress, [key]: {} }), key + ' must remain an array');
}
for (const corrupt of [
  { ...progress, read: { 'c01-0': 'true' } },
  { ...progress, code: { 'c01-l1': { code: 'print(1)' } } },
  { ...progress, labs: { 'c01-l1': { passed: 'true' } } },
  { ...progress, startDate: '2026-02-30' },
  { ...progress, sessions: [{ date: '2026-10-30', seconds: -1 }] },
  { ...progress, review: ['c01-l2'] },
  { ...progress, projects: { p01: { ratings: [4, 4, 5, 4, 4] } } },
  { ...progress, exams: { c01: { passed: true, best: 40 } } },
  { ...progress, exams: { c01: { attempts: [{ correct: 3, score: 88, passed: true, codePassed: true, answers: [], at: 100 }] } } },
  { ...progress, exams: { c01: { active: { answers: [], code: 'print(2)', verifiedCode: 'print(1)', codePassed: true, started: 100, deadline: 200 } } } }
]) assert.throws(() => validateImport(corrupt), 'Corrupt nested progress must not be accepted as a valid backup');
const unsafeBackup = JSON.parse(JSON.stringify(progress));
Object.defineProperty(unsafeBackup.notes, '__proto__', { value: 'unsafe', enumerable: true });
assert.throws(() => validateImport(unsafeBackup), 'Unsafe object keys must be rejected');
assert.throws(() => validateImport({ ...progress, notes: { large: 'x'.repeat(10_000_001) } }), 'Oversized backup must be rejected');
const anotherState = emptyState();
anotherState.read.sentinel = true;
anotherState.sessions.push({ minutes: 1 });
assert.deepEqual(emptyState().read, {}, 'New learners must not share nested progress objects');
assert.deepEqual(emptyState().sessions, [], 'New learners must not share history arrays');

const byLanguage = Object.fromEntries(['python', 'sql', 'r'].map(language => [language, exercises.filter(exercise => exercise.language === language).length]));
const oldDraft = { answers: [2, null, 1], code: '# draf pengguna', codePassed: false, started: 100, deadline: 200 };
const restored = validateImport(JSON.parse(JSON.stringify(progress)));
restored.exams.c01.priorDraft = { ...oldDraft, code: '# earlier draft' };
restored.exams.c01.active = oldDraft;
const oldHistory = structuredClone(restored.exams.c01.attempts);
archiveOlderExamDrafts(restored);
assert.equal(restored.exams.c01.active, undefined, 'Old answers must not be graded against new questions');
assert.equal(restored.exams.c01.archivedDrafts.length, 2);
assert.deepEqual(restored.exams.c01.archivedDrafts[1], oldDraft);
assert.deepEqual(restored.exams.c01.attempts, oldHistory);
restored.exams.c01.active = { ...oldDraft, revision: ASSESSMENT_REVISION };
const restoredAgain = validateImport(JSON.parse(JSON.stringify(restored)));
archiveOlderExamDrafts(restoredAgain);
assert.deepEqual(restoredAgain.exams.c01.active, restored.exams.c01.active);
assert.deepEqual(restoredAgain.exams.c01.archivedDrafts, restored.exams.c01.archivedDrafts);

const {dataSkills} = await import('./dist/arena-data.js');
const {biSkills} = await import('./dist/arena-bi.js');
const {financeSkills} = await import('./dist/arena-finance.js');
const {deliverySkills} = await import('./dist/arena-delivery.js');
const {techSkills} = await import('./dist/arena-tech.js');
const {mocks: arenaMocks} = await import('./dist/arena-mocks.js');
const arenaSkills = [...dataSkills, ...biSkills, ...financeSkills, ...deliverySkills, ...techSkills];
const arenaIds = new Set();
const moduleIds = new Set([...allChapters.map(c => c.id), ...modules.map(m => m.id)]);
for (const skill of arenaSkills) {
  assert.ok(!arenaIds.has(skill.id), 'duplicate arena skill ' + skill.id); arenaIds.add(skill.id);
  assert.ok(skill.mcq.length >= 6 && skill.prompts.length >= 3 && skill.tasks.length >= 2, skill.id + ': needs 6 questions, 3 prompts and 2 tests');
  for (const [q, options, answer, why] of skill.mcq) assert.ok(options.length === 4 && answer >= 0 && answer < 4 && q && why, skill.id + ': malformed question');
  for (const id of skill.learn) assert.ok(moduleIds.has(id), skill.id + ': unknown lesson link ' + id);
}
for (const task of [...arenaSkills.flatMap(s => s.tasks), ...arenaMocks.flatMap(m => m.parts)]) {
  assert.ok(!arenaIds.has(task.id), 'duplicate arena task ' + task.id); arenaIds.add(task.id);
  if (task.kind === 'sql') assert.ok(task.setup && task.expected && task.variant, task.id + ': SQL test needs setup, reference and a changed dataset');
  if (task.kind === 'python') assert.ok(task.tests && task.solution, task.id + ': Python test needs tests and a solution');
  if (task.kind === 'case') assert.ok(task.rubric.length >= 4, task.id + ': case needs a rubric');
  for (const field of task.fields ?? []) assert.ok(field.length === 4 && Number.isFinite(field[1]) && field[2] >= 0, task.id + ': malformed result field');
}
const arenaState = validateImport(JSON.parse(JSON.stringify({...emptyState(), arena: {s: {'sql-joins': {k: 100, kAt: 1, p: 80, t: {'sj-1': 2}}}, m: {'bie-freight-spike': {t: {'m1-a': 3}}}}})));
assert.equal(arenaState.arena.s['sql-joins'].k, 100);
assert.throws(() => validateImport({...emptyState(), arena: {s: {'Bad Key': {}}}}));

const {mergeProgress} = await import('./dist/sync-merge.js');
const deviceA = {...emptyState(), read: {'c01-0': true}, labs: {x: {passed: true, at: 5}}, code: {x: 'new draft'}, bookmarks: ['c01'], forge: {u: {read: [0, 2]}}, arena: {s: {'sql-joins': {k: 80}}, m: {}}};
const deviceB = {...emptyState(), read: {'c02-1': true}, labs: {x: {passed: false, at: 9}}, code: {x: 'old draft'}, bookmarks: ['c05'], forge: {u: {read: [1]}}, arena: {s: {'sql-joins': {k: 100, p: 60}}, m: {}}};
const merged = mergeProgress(deviceA, deviceB);
assert.deepEqual(Object.keys(merged.read).sort(), ['c01-0', 'c02-1']);
assert.equal(merged.labs.x.passed, true); assert.equal(merged.labs.x.at, 9);
assert.equal(merged.code.x, 'new draft');
assert.deepEqual([...merged.bookmarks].sort(), ['c01', 'c05']);
assert.deepEqual([...merged.forge.u.read].sort(), [0, 1, 2]);
assert.deepEqual(merged.arena.s['sql-joins'], {k: 100, p: 60});
validateImport(JSON.parse(JSON.stringify(merged)));

console.log(JSON.stringify({
  status: 'PASS',
  arenaSkills: arenaSkills.length,
  arenaKnowledgeQuestions: arenaSkills.reduce((a, s) => a + s.mcq.length, 0),
  arenaInterviewPrompts: arenaSkills.reduce((a, s) => a + s.prompts.length, 0),
  arenaTechnicalTests: arenaSkills.reduce((a, s) => a + s.tasks.length, 0),
  arenaMockLoops: arenaMocks.length,
  arenaMockParts: arenaMocks.reduce((a, m) => a + m.parts.length, 0),
  coreChapters: chapters.length,
  starterChapters: starterChapters.length,
  lessons: 87,
  practiceLabs: exercises.length-allChapters.length,
  examChallenges: 29,
  conceptQuestions: 145,
  projects: projects.length,
  technicalModules: modules.length,
  technicalLessons: modules.length * 3,
  technicalDrills: modules.length * 3,
  technicalExamCases: modules.length * 5,
  changedScenarioChecks: modules.length,
  practiceActivities: library.length,
  workbenches: modules.length,
  auditedCompetencyGroups: auditRows.length,
  separateKnowledgeExams: topics.length,
  separateTechnicalExams: topics.length,
  interviewKnowledgeQuestions: topics.length*6,
  exercisesByLanguage: byLanguage
}, null, 2));
