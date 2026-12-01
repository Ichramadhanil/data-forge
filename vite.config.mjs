import { readFile } from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

const root=fileURLToPath(new URL('./dist/',import.meta.url));
const outDir=fileURLToPath(new URL('./build/',import.meta.url));
const qaFile=new URL('./qa.html',import.meta.url);

export default defineConfig({
  root,
  base:'./',
  build:{outDir,emptyOutDir:true,license:{fileName:'dependency-licenses.md'}},
  worker:{format:'es'},
  server:{host:'127.0.0.1',port:5173,strictPort:true},
  preview:{host:'127.0.0.1',port:4173,strictPort:true},
  plugins:[{
    name:'font-license-notices',
    apply:'build',
    async generateBundle(){
      for(const family of ['manrope','newsreader','jetbrains-mono']){
        const source=await readFile(new URL(`./node_modules/@fontsource-variable/${family}/LICENSE`,import.meta.url),'utf8');
        this.emitFile({type:'asset',fileName:`licenses/${family}.txt`,source});
      }
    },
  },{
    name:'local-runtime-verification',
    configureServer(server){
      server.middlewares.use('/__qa',async (req,res,next)=>{
        try {
          const html=await server.transformIndexHtml('/__qa',await readFile(qaFile,'utf8'));
          res.setHeader('Content-Type','text/html; charset=utf-8');
          res.end(html);
        } catch(error){next(error);}
      });
    },
  }],
});
