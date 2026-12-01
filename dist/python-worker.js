import {pythonPracticeCheck} from './python-transfer.js';

// Grading is about behaviour, not about matching the reference text:
// - every check is scored separately, so a run reports "5 of 6 checks" instead of pass/fail only
// - SQL accepts any column names when the values match, any row order unless the task asks for an order,
//   and unrounded numbers that round to the reference value
// - when a learner copies the given dataset lines into the editor, those lines are ignored on replay,
//   so the code is still tested on changed inputs
let py, queue=Promise.resolve(), helpersReady=false;
const base='https://cdn.jsdelivr.net/pyodide/v314.0.7/full/';

const HELPERS=`
import ast as _df_ast, math as _df_math, json as _df_json

def _df_strip_fixture(code, setup):
    try:
        tree=_df_ast.parse(code); given_tree=_df_ast.parse(setup or '')
    except SyntaxError:
        return code
    given={}
    for node in given_tree.body:
        if isinstance(node,_df_ast.Assign) and len(node.targets)==1 and isinstance(node.targets[0],_df_ast.Name):
            given[node.targets[0].id]=_df_ast.dump(node.value)
    lines=code.splitlines(keepends=True)
    owners={}
    for node in tree.body:
        for i in range(node.lineno-1,node.end_lineno):
            owners.setdefault(i,[]).append(node)
    drop=set()
    for node in tree.body:
        if isinstance(node,_df_ast.Assign) and len(node.targets)==1 and isinstance(node.targets[0],_df_ast.Name) \\
           and given.get(node.targets[0].id)==_df_ast.dump(node.value):
            span=range(node.lineno-1,node.end_lineno)
            if all(owners.get(i)==[node] for i in span):
                drop.update(span)
    return ''.join(line for i,line in enumerate(lines) if i not in drop) if drop else code

def _df_is_check(node):
    return isinstance(node,_df_ast.Try) or any(isinstance(n,(_df_ast.Assert,_df_ast.Raise)) for n in _df_ast.walk(node))

def _df_message(error, source=''):
    text=str(error).strip()
    line=' '.join(source.split())
    line=line if len(line)<=160 else line[:157]+'...'
    where=(' Check: '+line) if line else ''
    if isinstance(error,AssertionError):
        return ('Check failed, got: '+text[:200]+'.' if text else 'A check did not hold.')+where
    return type(error).__name__+(': '+text[:200] if text else '')+where

def _df_run_checks(tests, ns):
    tree=_df_ast.parse(tests)
    passed=total=0; failures=[]
    for node in tree.body:
        check=_df_is_check(node)
        total+=check
        try:
            exec(compile(_df_ast.Module(body=[node],type_ignores=[]),'<checks>','exec'),ns)
            passed+=check
        except Exception as error:
            failures.append(_df_message(error,_df_ast.get_source_segment(tests,node) or ''))
    return passed,total,failures
`;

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
    if(!helpersReady){py.runPython(HELPERS);helpersReady=true;}
    py.setStdout({batched:s=>{if(recordOutput&&logs.length<200){logs.push(s.slice(0,3000));printed.push(s.slice(0,3000));}}});
    py.setStderr({batched:s=>{if(recordOutput&&logs.length<200)logs.push(s.slice(0,3000));}});
    const combined=m.language==='sql'?(m.setup||''):[m.setup,m.code,m.tests].filter(Boolean).join('\n');
    self.postMessage({type:'status',id:m.id,message:'Loading packages and running code…'});
    await py.loadPackagesFromImports(combined);
    const ns=py.runPython("{'__name__': '__main__'}");
    try {
      if(m.language==='sql'){
        await py.runPythonAsync("import sqlite3, json, math, re\nconn=sqlite3.connect(':memory:')",{globals:ns});
        if(m.setup)await py.runPythonAsync(m.setup,{globals:ns});
        ns.set('_student_sql',m.code);ns.set('_reference_sql',m.expectedSQL||'');ns.set('_changed_input',m.sqlVariant||'');
        ns.set('_plan_only',Boolean(m.plan));
        ns.set('_require_date_search',m.exerciseId==='c10-l4');
        const result=await py.runPythonAsync(`
def _decimals(x):
    text=repr(float(x))
    if 'e' in text or '.' not in text: return None
    return len(text.split('.')[1].rstrip('0'))

def _equal(a,b):
    if isinstance(a,(int,float)) and isinstance(b,(int,float)) and not isinstance(a,bool):
        if math.isclose(a,b,rel_tol=1e-6,abs_tol=1e-7): return True
        d=_decimals(b)
        return d is not None and d<=6 and math.isclose(round(a,d),b,rel_tol=1e-9,abs_tol=10**-(d+2))
    if isinstance(a,str) and isinstance(b,str): return a==b
    return a==b

def _query(query):
    cursor=conn.execute(query)
    assert cursor.description is not None, 'Write a SELECT query that returns a table.'
    rows=cursor.fetchmany(1001)
    assert len(rows)<=1000, 'Your query returned more than 1,000 rows.'
    return [item[0] for item in cursor.description],rows

def _ordered(sql):
    text=re.sub(r"'(?:[^']|'')*'","''",sql)
    depth=0; out=[]
    for ch in text:
        if ch=='(': depth+=1
        elif ch==')': depth-=1
        elif depth==0: out.append(ch)
    return re.search(r'\\border\\s+by\\b',''.join(out),re.I) is not None

def _key(row):
    return tuple((0,'') if v is None else (1,round(v,6)) if isinstance(v,(int,float)) else (2,str(v)) for v in row)

def _rows_match(rows, expected, ordered):
    same=lambda x,y: len(x)==len(y) and all(_equal(a,b) for a,b in zip(x,y))
    if all(same(x,y) for x,y in zip(rows,expected)): return True, ''
    if all(same(x,y) for x,y in zip(sorted(rows,key=_key),sorted(expected,key=_key))):
        return (not ordered), 'The rows are right but in a different order. Sort them as the task asks.'
    return False, 'Some values differ from the expected result. Check filters, joins, NULL handling and aggregation.'

def _grade(cols, rows, label=''):
    expected_cols,expected=_query(_reference_sql)
    notes=[]; checks=[]
    checks.append(('columns',len(cols)==len(expected_cols),label+'Return '+str(len(expected_cols))+' columns: '+', '.join(expected_cols)+'.'))
    if checks[-1][1] and [c.casefold() for c in cols]!=[c.casefold() for c in expected_cols]:
        notes.append('Column names differ from the prompt ('+', '.join(expected_cols)+'). Values are graded, names are not.')
    checks.append(('rows',len(rows)==len(expected),label+'Expected '+str(len(expected))+' rows, got '+str(len(rows))+'.'))
    ok,why=_rows_match(rows,expected,_ordered(_reference_sql)) if checks[0][1] and checks[1][1] else (False,'Fix the column and row counts first.')
    checks.append(('values',ok,label+why))
    return checks,notes

conn.execute('PRAGMA query_only=ON')
_cols,_rows=_query(('EXPLAIN QUERY PLAN ' if _plan_only else '')+_student_sql)
_report={'columns':_cols,'rows':_rows,'passed':False,'checks':0,'total':0,'failures':[],'notes':[]}
if _reference_sql and not _plan_only:
    _checks,_notes=_grade(_cols,_rows)
    _report['notes']+=_notes
    if _changed_input:
        conn.execute('PRAGMA query_only=OFF')
        conn.executescript(_changed_input)
        conn.execute('PRAGMA query_only=ON')
        try:
            _second,_=_grade(*_query(_student_sql),label='Changed dataset: ')
            _ok=all(c[1] for c in _second)
            _checks.append(('changed',_ok,next((c[2] for c in _second if not c[1]),'')))
        except Exception as error:
            _checks.append(('changed',False,'Changed dataset: '+str(error)))
    if _require_date_search:
        details=[row[3].casefold().replace(' ','') for row in conn.execute('EXPLAIN QUERY PLAN '+_student_sql)]
        keys=('search','ix_history_customer_date','customer_id=?','sold_on>?','sold_on<?')
        _checks.append(('plan',any(all(key in detail for key in keys) for detail in details),'The rows match. Use both index keys for the search. Inspect the plan and keep the date range on the original sold_on column.'))
    _report['checks']=sum(1 for c in _checks if c[1]); _report['total']=len(_checks)
    _report['failures']=[c[2] for c in _checks if not c[1]]
    _report['passed']=_report['checks']==_report['total']
json.dumps(_report)`,{globals:ns});
        const report=JSON.parse(result);
        self.postMessage({id:m.id,ok:true,output:logs.join('\n'),table:{columns:report.columns,rows:report.rows},passed:m.grade?report.passed:false,
          score:m.grade&&report.total?{passed:report.checks,total:report.total}:null,failures:report.failures,notes:report.notes,
          error:report.failures.join(' ')});
      }else{
        if(m.setup)await py.runPythonAsync(m.setup,{globals:ns});
        const result=await py.runPythonAsync(m.code,{globals:ns});
        if(result!==undefined&&result!==null){logs.push(String(result).slice(0,4000));if(result.destroy)result.destroy();}
        let score=null, failures=[];
        if(m.grade&&m.tests){
          const {variants,stdout}=pythonPracticeCheck(m.exerciseId??'');
          let passed=0,total=0;
          if(stdout!==undefined){
            total++;
            const norm=s=>s.split('\n').map(line=>line.trimEnd()).filter(Boolean).join('\n');
            if(norm(printed.join('\n'))===norm(stdout))passed++;
            else failures.push('Check the printed output: it should be exactly "'+stdout+'". Remove extra debug lines.');
          }
          recordOutput=false;
          ns.set('_df_tests',m.tests);
          const run=py.runPython('_df_run_checks')(m.tests,ns);
          const [p,t,fails]=run.toJs();run.destroy();
          passed+=p;total+=t;failures.push(...fails);
          const replayCode=py.runPython('_df_strip_fixture')(m.code,m.setup||'');
          for(const [setup,checks] of variants){
            total++;
            const replay=py.runPython("{'__name__': '__main__'}");
            try {
              await py.runPythonAsync(setup,{globals:replay});
              const output=await py.runPythonAsync(replayCode,{globals:replay});
              output?.destroy?.();
              await py.runPythonAsync(checks,{globals:replay});
              passed++;
            } catch(error){
              const detail=String(error.message||error).trim().split('\n').at(-1);
              failures.push('Your code passed the visible fixture but failed when the supplied inputs changed. '+detail);
            } finally { replay.destroy(); }
          }
          score={passed,total};
        }
        self.postMessage({id:m.id,ok:true,output:logs.join('\n'),passed:!!(score&&score.total&&score.passed===score.total&&!failures.length),score,failures,error:failures.join(' ')});
      }
    }finally{ns.destroy();}
  }catch(e){self.postMessage({id:m.id,ok:false,passed:false,output:logs.join('\n'),error:String(e.message||e)});}
}
self.onmessage=e=>{queue=queue.then(()=>execute(e.data));};
