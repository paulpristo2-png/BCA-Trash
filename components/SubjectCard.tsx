import Link from "next/link";
import { ArrowUpRight, BookOpen, BrainCircuit, Calculator, Code2, Database, FileCode2, Globe2, GraduationCap, Layers3, Library, Monitor, Network, Cpu, Terminal, Atom, Binary, Workflow, Blocks, ChartNoAxesCombined } from "lucide-react";
const icons = [Code2,BrainCircuit,Database,Globe2,Calculator,BookOpen,Network,Terminal,Cpu,FileCode2,ChartNoAxesCombined,Library,Atom,Binary,Layers3,Monitor,Workflow,Blocks,GraduationCap,BookOpen];
export function SubjectCard({subject,index,count}:{subject:{id:string;name:string};index:number;count:number}) {
  const Icon=icons[index%icons.length];
  return <Link href={`/subjects/${subject.id}`} className="glass group relative overflow-hidden rounded-2xl p-5 transition duration-300">
    <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-300/[.05] blur-2xl transition group-hover:bg-emerald-300/[.12]"/>
    <div className="relative flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl border border-emerald-300/15 bg-emerald-300/[.08] text-emerald-300"><Icon size={22}/></span><ArrowUpRight size={17} className="text-white/25 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-300"/></div>
    <div className="relative mt-6"><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-emerald-200/40">Subject {String(index+1).padStart(2,"0")}</p><h3 className="mt-1 line-clamp-2 min-h-14 text-lg font-semibold">{subject.name}</h3><p className="mt-2 text-xs text-emerald-100/40">{count} resources <span className="px-1">·</span> Explore library</p></div>
  </Link>;
}
