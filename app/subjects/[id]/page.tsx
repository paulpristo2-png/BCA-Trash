import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, FileQuestion, ClipboardList, FolderOpen } from "lucide-react";
import { Brand } from "@/components/Brand";
import { CATEGORIES } from "@/lib/constants";
import { ResourceList } from "@/components/ResourceList";
import { createClient } from "@/lib/supabase/server";
import type { Resource } from "@/lib/types";

const icons=[BookOpen,FileQuestion,ClipboardList,FolderOpen];
export const dynamic="force-dynamic";
export default async function SubjectPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{category?:string}>}) {
  const {id}=await params; const {category}=await searchParams;
  const supabase=await createClient();
  const {data:subject}=await supabase.from("subjects").select("id,name").eq("id",id).single();
  if(!subject) notFound();
  const {data}=await supabase.from("resources").select("id,subject_id,category,title,description,file_path,file_name,mime_type,size_bytes,created_at").eq("subject_id",id).order("created_at",{ascending:false});
  const resources=(data??[]) as Resource[];
  const selected=CATEGORIES.find(c=>c.key===category)?.key??"notes";
  return <main className="min-h-screen bg-grid"><header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 lg:px-8"><Brand/><Link href="/" className="inline-flex items-center gap-2 text-sm text-emerald-100/55 hover:text-emerald-300"><ArrowLeft size={16}/> Library</Link></header>
    <section className="mx-auto max-w-5xl px-5 pb-20 pt-10 lg:px-8"><p className="text-xs font-semibold uppercase tracking-[.22em] text-emerald-300">Subject library</p><h1 className="display mt-3 text-4xl font-bold sm:text-5xl">{subject.name}</h1><p className="mt-3 text-sm text-emerald-100/45">Browse resources, organised to make your next study session easier.</p>
      <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">{CATEGORIES.map((c,i)=>{const Icon=icons[i];const n=resources.filter(r=>r.category===c.key).length;return <a key={c.key} href={`?category=${c.key}`} className={`glass rounded-2xl p-4 transition ${selected===c.key?"border-emerald-300/40 bg-emerald-300/[.07]":""}`}><Icon className="mb-4 text-emerald-300" size={21}/><p className="font-semibold">{c.label}</p><p className="mt-1 text-xs text-emerald-100/40">{n} resources</p></a>})}</div>
      <div className="mt-9"><div className="mb-4"><h2 className="display text-2xl font-bold">{CATEGORIES.find(c=>c.key===selected)?.label}</h2><p className="mt-1 text-sm text-emerald-100/40">{CATEGORIES.find(c=>c.key===selected)?.hint}</p></div><ResourceList resources={resources.filter(r=>r.category===selected)}/></div>
    </section></main>;
}
