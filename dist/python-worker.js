import {pythonPracticeCheck} from './python-transfer.js';

let py, queue=Promise.resolve();
const base='https://cdn.jsdelivr.net/pyodide/v314.0.7/full/';
async function execute(m){
  const logs=[];
  const printed=[];
  let recordOutput=true;
  try {
    if(!py){
      self.postMessage({type:'status',id:m.id,message:'Downloading Python. The first load can take a few minutes…'});
      const {loadPyodide}=await import(base+'pyodide.mjs');
      py=await loadPyodide({indexURL:base});
    }
    py.setStdout({batched:s=>{if(recordOutput&&logs.length<200){logs.push(s.slice(0,3000));printed.push(s.slice(0,3000));}}});
    py.setStderr({batched:s=>{if(recordOutput&&logs.length<200)logs.push(s.slice(0,3000));}});
    const combined=m.language==='sql'?(m.setup||''):[m.setup,m.code,m.tests].filter(Boolean).join('\n');
    self.postMessage({type:'status',id:m.id,message:'Loading packages and running code…'});
    await py.loadPackagesFromImports(combined);
    const ns=py.runPython("{'__name__': '__main__'}");
    try {
      if(m.language==='sql'){
        await py.runPythonAsync("import sqlite3, json, math\nconn=sqlite3.connect(':memory:')",{globals:ns});
        if(m.setup)await py.runPythonAsync(m.setup,{globals:ns});
        ns.set('_student_sql',m.code);ns.set('_reference_sql',m.expectedSQL||'');ns.set('_changed_input',m.sqlVariant||'');
        ns.set('_plan_only',Boolean(m.plan));
        ns.set('_require_date_search',m.exerciseId==='c10-l4');
        const result=await py.runPythonAsync(`
def _equal(a,b):
    if isinstance(a,(int,float)) and isinstance(b,(int,float)):
        return math.isclose(a,b,rel_tol=1e-6,abs_tol=1e-7)
    return a==b

def _query(query):
    cursor=conn.execute(query)
    assert cursor.description is not None, 'Write a SELECT query that returns a table.'
    rows=cursor.fetchmany(1001)
    assert len(rows)<=1000, 'Your query returned more than 1,000 rows.'
    return [item[0] for item in cursor.description],rows

def _check(cols, rows):
    expected_cols,expected=_query(_reference_sql)
    assert [name.casefold() for name in cols]==[name.casefold() for name in expected_cols], 'Use the output column names and order in the prompt.'
    assert len(rows)==len(expected), 'Check the number of output rows.'
    assert all(all(_equal(a,b) for a,b in zip(x,y)) for x,y in zip(rows,expected)), 'Check values, NULL handling, aggregation, and row order.'
    if _require_date_search:
        details=[row[3].casefold().replace(' ','') for row in conn.execute('EXPLAIN QUERY PLAN '+_student_sql)]
        keys=('search','ix_history_customer_date','customer_id=?','sold_on>?','sold_on<?')
        assert any(all(key in detail for key in keys) for detail in details), 'The rows match. Use both index keys for the search. Inspect the plan and keep the date range on the original sold_on column.'

conn.execute('PRAGMA query_only=ON')
_cols,_rows=_query(('EXPLAIN QUERY PLAN ' if _plan_only else '')+_student_sql)
if _reference_sql and not _plan_only:
    _check(_cols,_rows)
    if _changed_input:
        conn.execute('PRAGMA query_only=OFF')
        conn.executescript(_changed_input)
        conn.execute('PRAGMA query_only=ON')
        try:
            _check(*_query(_student_sql))
        except Exception as error:
            raise AssertionError('Your query passed the first dataset but failed a second valid dataset. ' + str(error)) from error
json.dumps({'columns':_cols,'rows':_rows,'passed':bool(_reference_sql)})`,{globals:ns});
        self.postMessage({id:m.id,ok:true,output:logs.join('\n'),table:JSON.parse(result),passed:m.grade?JSON.parse(result).passed:false});
      }else{
        if(m.setup)await py.runPythonAsync(m.setup,{globals:ns});
        const result=await py.runPythonAsync(m.code,{globals:ns});
        if(result!==undefined&&result!==null){logs.push(String(result).slice(0,4000));if(result.destroy)result.destroy();}
        if(m.grade&&m.tests){
          const {variants,stdout}=pythonPracticeCheck(m.exerciseId??'');
          if(stdout!==undefined&&printed.join('\n').trimEnd()!==stdout){
            throw Error('Check the printed output and remove any extra debug lines.');
          }
          await py.runPythonAsync(m.tests,{globals:ns});
          recordOutput=false;
          for(const [setup,checks] of variants){
            const replay=py.runPython("{'__name__': '__main__'}");
            try {
              await py.runPythonAsync(setup,{globals:replay});
              const output=await py.runPythonAsync(m.code,{globals:replay});
              output?.destroy?.();
              await py.runPythonAsync(checks,{globals:replay});
            } catch(error){
              const detail=String(error.message||error).trim().split('\n').at(-1);
              throw Error('Your code passed the visible fixture but failed when the supplied inputs changed. '+detail);
            } finally { replay.destroy(); }
          }
        }
        self.postMessage({id:m.id,ok:true,output:logs.join('\n'),passed:!!(m.grade&&m.tests)});
      }
    }finally{ns.destroy();}
  }catch(e){self.postMessage({id:m.id,ok:false,passed:false,output:logs.join('\n'),error:String(e.message||e)});}
}
self.onmessage=e=>{queue=queue.then(()=>execute(e.data));};
