import {basicSetup} from 'codemirror';
import {EditorState,Prec} from '@codemirror/state';
import {EditorView,keymap} from '@codemirror/view';
import {StreamLanguage} from '@codemirror/language';
import {indentMore} from '@codemirror/commands';
import {python} from '@codemirror/lang-python';
import {sql,SQLite} from '@codemirror/lang-sql';
import {r} from '@codemirror/legacy-modes/mode/r';
import {oneDark} from '@codemirror/theme-one-dark';

export function enhanceEditor(field: HTMLTextAreaElement, language: string, check: () => void): () => void {
  const grammar = language==='sql' ? sql({dialect:SQLite}) : language==='r' ? StreamLanguage.define(r) : python();
  const host=document.createElement('div');
  host.className='forge-editor-host';
  field.after(host);

  const surface=EditorView.theme({
    '&':{background:'#171615',color:'#ece9e4',fontSize:'13px'},
    '.cm-gutters':{background:'#171615',color:'#7a766f',borderRight:'1px solid #2a2927'},
    '.cm-scroller':{minHeight:'260px',maxHeight:'480px',overflow:'auto'},
    '.cm-content':{padding:'13px 3px'},
    '.cm-activeLine':{backgroundColor:'#211f1d'},
    '.cm-activeLineGutter':{backgroundColor:'#211f1d',color:'#d9d5cf'},
  });

  const view:EditorView=new EditorView({
    parent:host,
    state:EditorState.create({
      doc:field.value,
      extensions:[
        basicSetup,oneDark,grammar,surface,EditorState.tabSize.of(4),
        EditorView.contentAttributes.of({'aria-label':field.getAttribute('aria-label')??'Code editor',spellcheck:'false',autocapitalize:'off'}),
        Prec.highest(keymap.of([
          {key:'Tab',run:indentMore,preventDefault:true},
          {key:'Mod-Enter',run:()=>{check();return true;}},
          {key:'Escape',run:()=>{
            if (view.dom.querySelector('.cm-tooltip-autocomplete')) return false;
            document.querySelector<HTMLButtonElement>('#run-code')?.focus();
            return true;
          }},
        ])),
        EditorView.updateListener.of(update=>{
          if(!update.docChanged)return;
          const value=update.state.doc.toString();
          if(field.value===value)return;
          field.value=value;
          field.dispatchEvent(new Event('input',{bubbles:true}));
        }),
      ],
    }),
  });
  field.hidden=true;
  const synchronize=()=>{
    if(field.value!==view.state.doc.toString())view.dispatch({changes:{from:0,to:view.state.doc.length,insert:field.value}});
  };
  field.addEventListener('input',synchronize);
  return ()=>{
    field.removeEventListener('input',synchronize);
    view.destroy();
    host.remove();
    field.hidden=false;
  };
}
