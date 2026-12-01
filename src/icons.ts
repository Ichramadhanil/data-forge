import {
  createElement,LayoutGrid,Map as MapIcon,CodeXml,FolderKanban,ChartNoAxesCombined,
  Settings2,ArrowRight,Check,Lock,Play,BookOpen,Sun,ChevronRight,Goal,
  Download,Layers3,Search,Network,List,Bookmark,Moon,X,Clock3,
  NotebookPen,TimerReset,Command,Compass,PanelTop,Layers,Database,Copy,Keyboard,LibraryBig,BookMarked,Trophy,Workflow,Timer,FileDown,Mic,Brain,Flag,ListChecks
} from 'lucide';

const glyphs={
  grid:LayoutGrid,map:MapIcon,code:CodeXml,folder:FolderKanban,chart:ChartNoAxesCombined,
  settings:Settings2,arrow:ArrowRight,check:Check,lock:Lock,play:Play,book:BookOpen,
  sun:Sun,chevron:ChevronRight,target:Goal,download:Download,layers:Layers3,
  search:Search,network:Network,list:List,bookmark:Bookmark,moon:Moon,close:X,
  clock:Clock3,notes:NotebookPen,review:TimerReset,command:Command,compass:Compass,
  panel:PanelTop,stack:Layers,database:Database,
  copy:Copy,keyboard:Keyboard,library:LibraryBig,glossary:BookMarked,
  trophy:Trophy,mindmap:Workflow,timer:Timer,file:FileDown,mic:Mic,brain:Brain,flag:Flag,checks:ListChecks,
};

export function icon(name: string, size=20): string {
  const glyph=Object.hasOwn(glyphs,name)?glyphs[name as keyof typeof glyphs]:BookOpen;
  return createElement(glyph,{width:size,height:size,'stroke-width':1.5,'aria-hidden':'true',focusable:'false'}).outerHTML;
}
