import {rTransfer} from './r-transfer.js';

let webR, queue=Promise.resolve();
async function execute(m){
 try{
  if(!webR){
   self.postMessage({type:'status',id:m.id,message:'Downloading R. The first load can take a few minutes…'});
   const {WebR,ChannelType}=await import('https://webr.r-wasm.org/v0.6.0/webr.mjs');
   webR=new WebR({baseUrl:'https://webr.r-wasm.org/v0.6.0/',channelType:ChannelType.PostMessage,interactive:false});await webR.init();
  }
  const rString=s=>JSON.stringify(s||'');
  const variant=m.grade?rTransfer(m.exerciseId):null;
  // Lines that repeat the given dataset are ignored on replay so copied inputs do not mask changed data.
  const given=new Set((m.setup||'').split('\n').map(line=>line.trim()).filter(line=>/^[A-Za-z_.][\w.]*\s*(<-|=)/.test(line)&&[...'([{'].every((open,i)=>line.split(open).length===line.split(')]}'[i]).length)));
  const replayCode=(m.code||'').split('\n').filter(line=>!given.has(line.trim())).join('\n');
  const replay=variant?`tryCatch({
    .replay <- new.env(parent=globalenv())
    eval(parse(text=${rString(variant[0])}), envir=.replay)
    invisible(capture.output(eval(parse(text=${rString(replayCode)}), envir=.replay)))
    eval(parse(text=${rString(variant[1])}), envir=.replay)
  }, error=function(e) stop(paste("The supplied inputs changed:", conditionMessage(e)), call.=FALSE))`:'';
  const program=`local({
    .env <- new.env(parent=globalenv())
    .text <- capture.output({
      eval(parse(text=${rString(m.setup)}), envir=.env)
      withVisible(eval(parse(text=${rString(m.code)}),envir=.env)) -> .val
      if (.val$visible) print(.val$value)
      ${m.grade?'eval(parse(text='+rString(m.tests)+'),envir=.env)':''}
    })
    ${replay}
    paste(.text,collapse="\\n")
  })`;
  const output=await webR.evalRString(program);
  self.postMessage({id:m.id,ok:true,output,passed:!!(m.grade&&m.tests)});
 }catch(e){self.postMessage({id:m.id,ok:false,passed:false,error:String(e.message||e)});}
}
self.onmessage=e=>{queue=queue.then(()=>execute(e.data));};
