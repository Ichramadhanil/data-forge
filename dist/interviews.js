import {analysisOfficeCases} from './cases-analysis-office.js';
import {financeDeliveryCases} from './cases-finance-delivery.js';
import {automationEngineeringCases} from './cases-automation-engineering.js';
import {examItems,correctAnswer,lessonPractice} from './forge-library.js';
import {codingKnowledge} from './coding-interview.js';
import {transferCases} from './transfer-cases.js';

export const cases = Object.fromEntries(Object.entries({...analysisOfficeCases,...financeDeliveryCases,...automationEngineeringCases})
 .map(([id,spec])=>[id,{...spec,transfer:transferCases[id]}]));
export const passMark = 80;
export const knowledgeItems = topic => topic.exam
 ? codingKnowledge(topic)
 : [...examItems(topic),{item:cases[topic.id].interview,lesson:cases[topic.id].interview[4]}];

export function knowledgeGrade(topic, answers = []) {
 const items=knowledgeItems(topic);
 const correct=items.map(({item},index)=>correctAnswer(item,answers[index]));
 return {correct,score:Math.round(correct.filter(Boolean).length / items.length * 100)};
}

// Presentation order changes without changing canonical answer indices in backups.
export function knowledgeChoiceOrder(items,round=0){
 let optionsLeft=0;
 return items.map(({item})=>{
  if(!Array.isArray(item[1]))return null;
  const size=item[1].length;
  const shift=((optionsLeft++ + round)%size+size)%size;
  return item[1].map((_,index)=>(index+item[2]+size-shift)%size);
 });
}

function checkValue(check, raw='') {
 const expected=check[2];
 if(typeof expected==='number') return correctAnswer(['',expected],raw);
 return raw.trim().toLowerCase().replace(/\s+/g,' ')===expected.toLowerCase();
}

export function workGrade(spec, record, preserveEarlier=false) {
 if(!record) return {score:null,passed:false,correct:[],transferCorrect:null,earlier:false};
 const correct=spec.checks.map((check,i)=>checkValue(check,record.answers[i]));
 const score=correct.filter(Boolean).length*20;
 const reviewComplete=record.artifact?.size>0 && record.proofs?.length===spec.evidence.length &&
   record.proofs.every(proof=>proof.trim()) && ['self','peer'].includes(record.reviewer);
 const basePass=score>=passMark && correct.at(-1) && reviewComplete;
 const transferCorrect=record.transfer?checkValue(['','',spec.transfer[3]],record.transfer.answer):null;
 const earlier=Boolean(basePass&&preserveEarlier&&!record.transfer);
 const passed=Boolean(basePass&&(earlier||(transferCorrect&&record.transfer.proof.trim())));
 return {score,correct,transferCorrect,earlier,passed};
}

export function parseInterviewCsv(source,spec) {
 const clean=source.replace(/^\uFEFF/,'').trim();
 const records=[];
 let row=[], field='', quoted=false, closed=false;
 function takeField(){row.push(field);field='';closed=false;}
 function takeRow(){takeField();records.push(row);row=[];}
 for(let i=0;i<clean.length;i++){
  const c=clean[i];
  if(quoted){
   if(c==='"' && clean[i+1]==='"'){field+='"';i++;}
   else if(c==='"'){quoted=false;closed=true;}
   else field+=c;
  } else if(c===',') takeField();
  else if(c==='\n'||c==='\r'){
   if(c==='\r'&&clean[i+1]==='\n')i++;
   takeRow();
  } else if(c==='"' && field==='' && !closed) quoted=true;
  else if(closed || c==='"') throw Error('Use valid CSV quoting.');
  else field+=c;
 }
 if(quoted) throw Error('Close the quoted CSV field.');
 if(field||row.length||closed) takeRow();
 const [header,...rows]=records;
 if(header?.map(s=>s.trim().toLowerCase()).join(',')!=='check,value') throw Error('Use the check,value header from the answer template.');
 const expected=new Set(spec.checks.map(check=>check[0]));
 const byKey=new Map();
 for(const record of rows){
  const [key,value]=record.map(text=>text.trim());
  if(record.length!==2||!expected.has(key)||byKey.has(key)||!value||value.length>80) throw Error('Submit one nonempty value for every unique template check.');
  byKey.set(key,value);
 }
 if(byKey.size!==expected.size) throw Error('Complete all five rows in the answer template.');
 return spec.checks.map(check=>byKey.get(check[0]));
}

export const outputTemplate = spec=>'check,value\n'+spec.checks.map(check=>check[0]+',').join('\n')+'\n';
export const getInterview = (state,id)=>state.interviews[id]??{};
export function newInterview(state,id){return state.interviews[id]??={};}

export function interviewStatus(state,topic) {
 const entry=getInterview(state,topic.id);
 const knowledge=entry.knowledgeBest?knowledgeGrade(topic,entry.knowledgeBest).score:null;
 const work=topic.exam ? {score:entry.codingPassedAt?100:null,passed:!!entry.codingPassedAt}
  : workGrade(cases[topic.id],entry.workBest??entry.workLatest,true);
 return {knowledge,work,passed:knowledge!==null && knowledge>=passMark && work.passed,legacy:!!state.exams[topic.id]?.passed};
}

const recallDays=[1,3,7,14,30];
export function recallItem(topic,entry) {
 const items=entry.knowledgeLatest?knowledgeItems(topic):(topic.exam?[]:lessonPractice(topic));
 if(!items.length)return null;
 const prior=entry.knowledgeLatest?knowledgeGrade(topic,entry.knowledgeLatest).correct:[];
 const missed=items.filter((_,index)=>!prior[index]);
 const bank=missed.length?missed:items;
 return bank[(entry.recall?.attempts??0)%bank.length];
}

export function seedRecall(entry,now=Date.now()){
 entry.recall??={box:0,due:now+86400000,attempts:0};
}

export function recordRecall(entry,passed,now=Date.now()){
 const prior=entry.recall;
 const attempts=(prior?.attempts??0)+1;
 if(passed&&prior&&prior.due>now){entry.recall={...prior,attempts};return;}
 const box=passed?Math.min((prior?.box??-1)+1,recallDays.length-1):0;
 entry.recall={box,due:now+recallDays[box]*86400000,attempts};
}
