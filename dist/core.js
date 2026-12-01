export const VERSION=1;
export const ASSESSMENT_REVISION = 3;

export function archiveOlderExamDrafts(state) {
  for (const exam of Object.values(state.exams)) {
    if (exam.priorDraft) {
      (exam.archivedDrafts ??= []).push(exam.priorDraft);
      delete exam.priorDraft;
    }
    if (exam.active && exam.active.revision !== ASSESSMENT_REVISION) {
      (exam.archivedDrafts ??= []).push(exam.active);
      delete exam.active;
    }
  }
}
export const emptyState=()=>({version:VERSION,startDate:'',read:{},labs:{},code:{},exams:{},notes:{},projects:{},sessions:[],review:[],lastChapter:'c01',forge:{},interviews:{},bookmarks:[],activity:{},arena:{s:{},m:{}}});
export function isPassed(state,id){
 const recent=state.interviews?.[id];
 return !!(state.exams[id]?.passed || (recent?.codingPassedAt && recent.knowledgeBestScore>=80));
}
export function unlocked(state,chapter,chapters){return chapter.order===1||isPassed(state,chapters.find(x=>x.order===chapter.order-1)?.id);}
export function readyForExam(state,chapter){return chapter.lessons.every((_,i)=>state.read[`${chapter.id}-${i}`])&&chapter.labs.every(x=>state.labs[x.id]?.passed);}
export function gradeExam(questions,answers,codePassed){const correct=questions.filter((q,i)=>answers[i]===q.answer).length;const score=correct*12+(codePassed?40:0);return{correct,score,passed:score>=80&&codePassed};}
export function makeSequence(chapters,projects){
 return chapters.flatMap(chapter=>[
  {type:'chapter',id:chapter.id,after:chapter.order},
  ...projects.filter(project=>project.after===chapter.order).map(project=>({type:'project',id:project.id,after:chapter.order})),
 ]);
}
export function validateImport(v){
 const fail=label=>{throw Error('Invalid backup: '+label);};
 const dangerous=new Set(['__proto__','constructor','prototype']);
 const object=(value,label)=>{
  if(!value||typeof value!=='object'||Array.isArray(value))fail(label);
  const proto=Object.getPrototypeOf(value);
  if(proto!==Object.prototype&&proto!==null)fail(label);
  if(Object.keys(value).some(key=>dangerous.has(key)))fail(label+' (unsafe key)');
  return value;
 };
 const string=(value,label,nonempty=false)=>{
  if(typeof value!=='string'||(nonempty&&(!value.length||value.length>256)))fail(label);
  return value;
 };
 const boolean=(value,label)=>{if(typeof value!=='boolean')fail(label);return value;};
 const number=(value,label,min=0,max=Number.MAX_SAFE_INTEGER,integer=false)=>{
  if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max||(integer&&!Number.isInteger(value)))fail(label);
  return value;
 };
 const timestamp=(value,label)=>number(value,label,0,8640000000000000);
 const date=(value,label,allowEmpty=false)=>{
  string(value,label);
  if(allowEmpty&&value==='')return value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))fail(label);
  const parsed=new Date(value+'T00:00:00Z');
  if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)fail(label);
  return value;
 };
 const array=(value,label)=>{if(!Array.isArray(value))fail(label);return value;};
 const answers=(value,label)=>{
  array(value,label);
  if(value.length>5)fail(label);
  return Array.from(value,(answer,i)=>answer===null?null:number(answer,label+'['+i+']',0,3,true));
 };
 const optional=(source,target,key,validate,label)=>{
  if(Object.hasOwn(source,key))target[key]=validate(source[key],label+'.'+key);
 };
 const required=(value,keys,label)=>{
  object(value,label);
  for(const key of keys)if(!Object.hasOwn(value,key))fail(label+'.'+key);
 };
 const record=(value,label)=>{
  required(value,['correct','score','passed','codePassed','answers','at'],label);
  const result={correct:number(value.correct,label+'.correct',0,5,true),score:number(value.score,label+'.score',0,100),passed:boolean(value.passed,label+'.passed'),codePassed:boolean(value.codePassed,label+'.codePassed'),answers:answers(value.answers,label+'.answers'),at:timestamp(value.at,label+'.at')};
  optional(value,result,'expired',boolean,label);
  optional(value,result,'revision',(v,name)=>number(v,name,1,ASSESSMENT_REVISION,true),label);
  if(result.score!==result.correct*12+(result.codePassed?40:0)||result.passed!==(result.score>=80&&result.codePassed))fail(label+' (inconsistent score)');
  return result;
 };
 const active=(value,label)=>{
  required(value,['answers','code','codePassed','started'],label);
  const result={answers:answers(value.answers,label+'.answers'),code:string(value.code,label+'.code'),codePassed:boolean(value.codePassed,label+'.codePassed'),started:timestamp(value.started,label+'.started')};
  optional(value,result,'deadline',timestamp,label);
  optional(value,result,'verifiedCode',string,label);
  optional(value,result,'verifiedReplay',boolean,label);
  optional(value,result,'revision',(v,name)=>number(v,name,1,ASSESSMENT_REVISION,true),label);
  if(result.deadline<result.started||(result.codePassed&&result.verifiedCode!==result.code))fail(label+' (inconsistent active exam)');
  return result;
 };
 const map=(value,label,validate)=>{
  object(value,label);
  const result={};
  for(const key of Object.keys(value)){
   string(key,label+' key',true);
   result[key]=validate(value[key],label+'.'+key);
  }
  return result;
 };
 object(v,'root');
 if(!Object.hasOwn(v,'version')||v.version!==VERSION)throw Error('Unsupported backup version. Choose a Data Forge v1 JSON export.');
 required(v,['read','labs','code','exams','notes','projects','sessions','review'],'root');
 let serialized;try{serialized=JSON.stringify(v);}catch{fail('JSON');}
 if(serialized.length>10000000)throw Error('The backup is too large.');
 const clean=emptyState();
 optional(v,clean,'bookmarks',(value,label)=>{
  const ids=array(value,label);
  if(ids.length>1000)fail(label);
  return [...new Set(ids.map((id,index)=>{
   const key=string(id,label+'['+index+']',true);
   if(!/^[a-z][a-z0-9-]{0,79}$/.test(key))fail(label);
   return key;
  }))];
 },'root');
 optional(v,clean,'resumeRoute',(value,label)=>{
  const route=string(value,label);
  if(route.length>150||!/^#(?:chapter|skill|interview)\/[a-z0-9-]+(?:\/[a-z0-9-]+){0,3}$/.test(route))fail(label);
  return route;
 },'root');
 optional(v,clean,'startDate',(value,label)=>date(value,label,true),'root');
 optional(v,clean,'lastChapter',(value,label)=>string(value,label,true),'root');
 optional(v,clean,'lastSkill',(value,label)=>string(value,label,true),'root');
 optional(v,clean,'lastSkillStep',(value,label)=>number(value,label,0,5,true),'root');
 optional(v,clean,'lastSkillTab',(value,label)=>{
  if(!['learn','drill','lab','exam'].includes(value))fail(label);
  return value;
 },'root');
 const fixedStrings=(value,label,count,limit)=>{
  const list=array(value,label);
  if(list.length!==count)fail(label);
  return Array.from(list,(item,i)=>{
   const text=string(item,label+'['+i+']');
   if(text.length>limit)fail(label);
   return text;
  });
 };
 const artifact=(value,label)=>{
  required(value,['name','size'],label);
  return {name:string(value.name,label+'.name',true),size:number(value.size,label+'.size',1,Number.MAX_SAFE_INTEGER,true)};
 };
 const reviewer=(value,label)=>{
  if(!['self','peer',''].includes(value))fail(label);
  return value;
 };
 const work=(value,label,draft=false)=>{
  object(value,label);
  if(!draft)required(value,['answers','artifact','proofs','reviewer','at'],label);
  const result={};
  optional(value,result,'answers',(list,name)=>fixedStrings(list,name,5,80),label);
  optional(value,result,'proofs',(list,name)=>fixedStrings(list,name,4,2400),label);
  optional(value,result,'artifact',artifact,label);
  optional(value,result,'reviewer',reviewer,label);
  optional(value,result,'transfer',(item,name)=>{
   required(item,['answer','proof'],name);
   const answer=string(item.answer,name+'.answer');
   const proof=string(item.proof,name+'.proof');
   if(answer.length>80||proof.length>2400||(!draft&&(!answer.trim()||!proof.trim())))fail(name);
   return {answer,proof};
  },label);
  optional(value,result,'at',timestamp,label);
  if(!draft&&(!result.reviewer || result.answers.some(item=>!item.trim()) || result.proofs.some(item=>!item.trim())))fail(label);
  return result;
 };
 optional(v,clean,'interviews',(value,label)=>map(value,label,(entry,name)=>{
  object(entry,name);
  const result={};
  for(const field of ['knowledgeDraft','knowledgeLatest','knowledgeBest'])
   optional(entry,result,field,(list,path)=>fixedStrings(list,path,6,80),name);
  for(const field of ['knowledgeAt','codingPassedAt'])optional(entry,result,field,timestamp,name);
  optional(entry,result,'knowledgeBestScore',(score,path)=>number(score,path,0,100,true),name);
  optional(entry,result,'knowledgeRound',(round,path)=>number(round,path,0,1000000,true),name);
  optional(entry,result,'workDraft',(item,path)=>work(item,path,true),name);
  optional(entry,result,'workLatest',work,name);
  optional(entry,result,'workBest',work,name);
  optional(entry,result,'recall',(value,path)=>{
   required(value,['box','due','attempts'],path);
   return {box:number(value.box,path+'.box',0,4,true),due:timestamp(value.due,path+'.due'),attempts:number(value.attempts,path+'.attempts',0,1000000,true)};
  },name);
  return result;
 }),'root');
 optional(v,clean,'forge',(value,label)=>map(value,label,(entry,name)=>{
  object(entry,name);
  const result={};
  const indices=(items,path,max)=>{
   const list=array(items,path);
   if(list.length>max+1 || new Set(list).size!==list.length)fail(path);
   return list.map(item=>number(item,path,0,max,true));
  };
  const shortAnswer=(value,path)=>{
   const answer=string(value,path);
   if(answer.length>80)fail(path);
   return answer;
  };
  const caseAnswers=(items,path)=>{
   const list=array(items,path);
   if(list.length!==5)fail(path);
   return Array.from(list,(item,index)=>shortAnswer(item,path+'['+index+']'));
  };
  optional(entry,result,'read',(items,path)=>indices(items,path,2),name);
  optional(entry,result,'checks',(items,path)=>indices(items,path,3),name);
  optional(entry,result,'evidence',(value,path)=>{
   if(string(value,path).length>10000)fail(path);
   return value;
  },name);
  optional(entry,result,'drills',(value,path)=>{
   object(value,path);
   for(const key of Object.keys(value))if(!/^[012]$/.test(key))fail(path);
   return map(value,path,shortAnswer);
  },name);
  optional(entry,result,'active',caseAnswers,name);
  optional(entry,result,'attempts',(items,path)=>{
   const list=array(items,path);
   if(list.length>50)fail(path);
   return list.map((item,index)=>caseAnswers(item,path+'['+index+']'));
  },name);
  return result;
 }),'root');
 clean.read=map(v.read,'read',boolean);
 clean.code=map(v.code,'code',string);
 clean.notes=map(v.notes,'notes',string);
 clean.labs=map(v.labs,'labs',(value,label)=>{
  object(value,label);const result={};
  optional(value,result,'passed',boolean,label);
  optional(value,result,'assisted',boolean,label);
  optional(value,result,'at',timestamp,label);
  optional(value,result,'best',(v,name)=>number(v,name,0,100,true),label);
  optional(value,result,'revision',(v,name)=>number(v,name,1,ASSESSMENT_REVISION,true),label);
  return result;
 });
 clean.exams=map(v.exams,'exams',(value,label)=>{
  object(value,label);
  const result={attempts:[],best:0,passed:false};
  if(Object.hasOwn(value,'attempts'))result.attempts=Array.from(array(value.attempts,label+'.attempts'),(item,i)=>record(item,label+'.attempts['+i+']'));
  optional(value,result,'best',(score,name)=>number(score,name,0,100),label);
  optional(value,result,'passed',boolean,label);
  optional(value,result,'lastPassedAt',timestamp,label);
  optional(value,result,'latest',record,label);
  optional(value,result,'active',active,label);
  optional(value,result,'priorDraft',active,label);
  optional(value,result,'archivedDrafts',(items,name)=>array(items,name).map((draft,i)=>active(draft,name+'['+i+']')),label);
  if(result.passed&&result.best<80)fail(label+' (inconsistent passing score)');
  return result;
 });
 clean.projects=map(v.projects,'projects',(value,label)=>{
  object(value,label);const result={ratings:[0,0,0,0,0]};
  if(Object.hasOwn(value,'ratings')){
   array(value.ratings,label+'.ratings');
   if(value.ratings.length!==5)fail(label+'.ratings');
   result.ratings=Array.from(value.ratings,(rating,i)=>number(rating,label+'.ratings['+i+']',0,4,true));
  }
  optional(value,result,'url',string,label);
  optional(value,result,'memo',string,label);
  return result;
 });
 clean.sessions=Array.from(array(v.sessions,'sessions'),(value,i)=>{
  const label='sessions['+i+']';required(value,['date','seconds'],label);
  return{date:date(value.date,label+'.date'),seconds:number(value.seconds,label+'.seconds')};
 });
 clean.review=Array.from(array(v.review,'review'),(value,i)=>{
  const label='review['+i+']';required(value,['id','at'],label);
  return{id:string(value.id,label+'.id',true),at:timestamp(value.at,label+'.at')};
 });
 optional(v,clean,'arena',(value,label)=>{
  object(value,label);
  const key=k=>{if(!/^[a-z0-9-]{1,48}$/.test(k))fail(label+' (key)');return k;};
  const stamps=(m,l)=>{object(m,l);const e=Object.entries(m);if(e.length>200)fail(l);return Object.fromEntries(e.map(([k,t])=>[key(k),timestamp(t,l+'.'+k)]));};
  const scores=(m,l)=>{object(m,l);const e=Object.entries(m);if(e.length>200)fail(l);return Object.fromEntries(e.map(([k,t])=>[key(k),number(t,l+'.'+k,0,100,true)]));};
  const out={s:{},m:{}};
  if(Object.hasOwn(value,'s')){object(value.s,label+'.s');for(const [id,r] of Object.entries(value.s)){object(r,label+'.s.'+id);const c={};
    for(const f of ['k','p'])if(Object.hasOwn(r,f))c[f]=number(r[f],label+'.s.'+id+'.'+f,0,100,true);
    for(const f of ['kAt','pAt'])if(Object.hasOwn(r,f))c[f]=timestamp(r[f],label+'.s.'+id+'.'+f);
    if(Object.hasOwn(r,'t'))c.t=stamps(r.t,label+'.s.'+id+'.t');if(Object.hasOwn(r,'b'))c.b=scores(r.b,label+'.s.'+id+'.b');out.s[key(id)]=c;}}
  if(Object.hasOwn(value,'m')){object(value.m,label+'.m');for(const [id,r] of Object.entries(value.m)){object(r,label+'.m.'+id);const c={};
    if(Object.hasOwn(r,'t'))c.t=stamps(r.t,label+'.m.'+id+'.t');if(Object.hasOwn(r,'b'))c.b=scores(r.b,label+'.m.'+id+'.b');out.m[key(id)]=c;}}
  return out;
 },'root');
 optional(v,clean,'activity',(value,label)=>{
  object(value,label);
  const entries=Object.entries(value);
  if(entries.length>800)fail(label);
  return Object.fromEntries(entries.map(([key,count])=>[date(key,label+'.key'),number(count,label+'.'+key,0,10000,true)]));
 },'root');
 return clean;
}
