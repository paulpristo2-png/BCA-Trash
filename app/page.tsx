import Link from "next/link";
import { Search, ShieldCheck, ArrowDown, FileStack, BookOpen, Sparkles, Clock3 } from "lucide-react";
import { Brand, Tagline } from "@/components/Brand";
import { SubjectCard } from "@/components/SubjectCard";
import { createClient } from "@/lib/supabase/server";
import type { Subject, Resource } from "@/lib/types";

export const dynamic = "force-dynamic";
export default async function Home({searchParams}:{searchParams:Promise<{q?:string}>}) {
  const {q=""}=await searchParams;
  let subjects:Subject[]=[]; let resources:Resource[]=[]; let dbError=false;
  try {
    const supabase=await createClient();
    const resourceQuery = supabase.from("resources")
      .select("id,subject_id,category,title,description,file_path,file_name,mime_type,size_bytes,created_at")
      .order("created_at",{ascending:false});
    const [s,r] = await Promise.all([
      supabase.from("subjects").select("id,name,position").order("position"),
      q ? resourceQuery.or(`title.ilike.%${q}%,description.ilike.%${q}%,file_name.ilike.%${q}%`).limit(100)
        : resourceQuery.limit(8)
    ]);
    if(s.error||r.error) dbError=true; else {subjects=s.data??[];resources=r.data??[];}
  } catch { dbError=true; }
  const counts = new Map<string,number>();
  // Counts for the cards are derived from the latest resource list only; the dashboard has exact totals.
  resources.forEach(r=>counts.set(r.subject_id,(counts.get(r.subject_id)??0)+1));
  return <main className="min-h-screen overflow-hidden bg-grid">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 lg:px-8"><Brand/><Link href="/admin" className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 px-4 py-2 text-xs font-semibold text-emerald-100/75 hover:bg-emerald-300/10"><ShieldCheck size={14}/> Admin login</Link></header>
    <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-12 lg:px-8 lg:pt-20">
      <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-emerald-400/[.08] blur-[110px]"/>
      <div className="relative max-w-3xl animate-in"><Tagline/><h1 className="display glow-text mt-7 text-5xl font-bold leading-[1.05] tracking-[-.055em] sm:text-7xl">Your BCA journey.<br/><span className="text-emerald-300">One vault.</span></h1><p className="mt-6 max-w-xl text-base leading-7 text-emerald-50/55 sm:text-lg">A growing library of notes, previous question papers and resources to help you learn with clarity and move forward with confidence.</p>
      <form action="/" className="glass mt-9 flex max-w-2xl items-center gap-3 rounded-2xl p-2"><Search className="ml-3 shrink-0 text-emerald-300" size={19}/><input name="q" defaultValue={q} placeholder="Search subjects and study materials..." className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-emerald-100/30"/><button className="btn-primary rounded-xl px-5 py-3 text-sm">Search</button></form>
      <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-xs text-emerald-100/45"><span className="flex items-center gap-2"><BookOpen size={14} className="text-emerald-300"/> 20 subject spaces</span><span className="flex items-center gap-2"><FileStack size={14} className="text-emerald-300"/> Four resource categories</span><span className="flex items-center gap-2"><Sparkles size={14} className="text-emerald-300"/> Built for BCA students</span></div></div>
      <div className="mt-16 grid gap-4 sm:grid-cols-3"><div className="glass rounded-2xl p-5"><p className="text-xs text-emerald-100/40">SUBJECT SPACES</p><p className="display mt-2 text-3xl font-bold">20</p></div><div className="glass rounded-2xl p-5"><p className="text-xs text-emerald-100/40">RESOURCE CATEGORIES</p><p className="display mt-2 text-3xl font-bold">04</p></div><div className="glass rounded-2xl p-5"><p className="text-xs text-emerald-100/40">LATEST ADDITIONS</p><p className="display mt-2 text-3xl font-bold">{resources.length}</p></div></div>
    </section>
    <section id="subjects" className="mx-auto max-w-7xl px-5 pb-20 lg:px-8"><div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.22em] text-emerald-300">The library</p><h2 className="display mt-2 text-3xl font-bold">Explore subjects<span className="text-emerald-300">.</span></h2><p className="mt-2 text-sm text-emerald-100/45">Pick a subject and find what you need.</p></div><span className="hidden items-center gap-2 text-xs text-emerald-100/35 sm:flex">Scroll to explore <ArrowDown size={14}/></span></div>
      {dbError&&<div className="mb-5 rounded-xl border border-amber-300/20 bg-amber-300/[.06] p-4 text-sm text-amber-100/80">Connect Supabase and run the included database setup to load the live library.</div>}
      {q && <div className="mb-8"><div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Search results</p><h3 className="display mt-2 text-2xl font-bold">Matches for “{q}”</h3><p className="mt-1 text-sm text-emerald-100/40">{resources.length} matching resources</p></div>{resources.length===0?<div className="glass rounded-2xl p-6 text-sm text-emerald-100/45">No matching resources found. Try another keyword.</div>:<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{resources.map(r=><Link key={r.id} href={`/subjects/${r.subject_id}?category=${r.category}`} className="glass rounded-2xl p-4 transition"><p className="truncate font-semibold">{r.title}</p><p className="mt-2 truncate text-xs text-emerald-100/40">{r.file_name}</p><p className="mt-2 text-[11px] capitalize text-emerald-300/70">{r.category.replaceAll("_"," ")}</p></Link>)}</div>}</div>}
      {subjects.length===0?<div className="glass rounded-2xl p-8 text-center text-sm text-emerald-100/50">Your 20 subject spaces will appear here after the database is initialized.</div>:<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{subjects.map((s,i)=><SubjectCard key={s.id} subject={s} index={i} count={counts.get(s.id)??0}/>)}</div>}
    </section>
    {resources.length>0&&<section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8"><div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.22em] text-emerald-300">Fresh from the vault</p><h2 className="display mt-2 text-2xl font-bold">Recently added</h2></div><Clock3 className="text-emerald-300/60"/></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{resources.slice(0,4).map(r=><Link key={r.id} href={`/subjects/${r.subject_id}`} className="glass rounded-2xl p-4"><p className="truncate font-semibold">{r.title}</p><p className="mt-2 text-xs text-emerald-100/40">{r.category.replaceAll("_"," ")} · {new Date(r.created_at).toLocaleDateString()}</p></Link>)}</div></section>}
    <footer className="border-t border-white/[.06] px-5 py-8 text-center text-xs text-emerald-100/35">BCA TRASH 🗑️ <span className="px-2">·</span> Dump the confusion. Collect the knowledge.</footer>
  </main>;
}
