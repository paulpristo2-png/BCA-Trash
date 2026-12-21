"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck, LogIn, LogOut, UploadCloud, Pencil, Trash2,
  FileText, Database, BookOpen, Plus, LoaderCircle, ArrowLeft,
  Save, X
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ADMIN_EMAIL, CATEGORIES } from "@/lib/constants";
import { Brand } from "@/components/Brand";
import type { Subject, Resource } from "@/lib/types";

export default function AdminPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const [subjectId, setSubjectId] = useState("");
  const [category, setCategory] = useState("notes");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);

  // Edit states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editSubjectId, setEditSubjectId] = useState("");
  const [editCategory, setEditCategory] = useState("notes");
  const [savingEdit, setSavingEdit] = useState(false);

  const supabase = createClient();

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
      setUser(null);
      return;
    }

    setUser(user.email);

    const [s, r] = await Promise.all([
      supabase.from("subjects")
        .select("id,name,position")
        .order("position"),

      supabase.from("resources")
        .select("*")
        .order("created_at", { ascending: false })
    ]);

    setSubjects(s.data ?? []);
    setResources(r.data ?? []);

    if (s.data?.[0] && !subjectId) {
      setSubjectId(s.data[0].id);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setMessage(error.message);
    } else {
      setPassword("");
      await load();
    }

    setBusy(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    router.refresh();
  }

  async function rename(id: string, name: string) {
    const { error } = await supabase
      .from("subjects")
      .update({ name })
      .eq("id", id);

    if (error) alert(error.message);
    else await load();
  }

  // Open edit form
  function startEdit(r: Resource) {
    setEditingId(r.id);
    setEditTitle(r.title);
    setEditDescription(r.description ?? "");
    setEditSubjectId(r.subject_id);
    setEditCategory(r.category);
    setMessage("");
  }

  // Cancel editing
  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
  }

  // Save edited resource
  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();

    if (!editingId || !editTitle.trim() || !editSubjectId) {
      setMessage("Please enter a title and select a subject.");
      return;
    }

    setSavingEdit(true);
    setMessage("");

    try {
      const { error } = await supabase
        .from("resources")
        .update({
          title: editTitle.trim(),
          description: editDescription.trim() || null,
          subject_id: editSubjectId,
          category: editCategory
        })
        .eq("id", editingId);

      if (error) throw error;

      setMessage("Material updated successfully!");
      cancelEdit();
      await load();

    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Unable to update material."
      );
    } finally {
      setSavingEdit(false);
    }
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();

    if (!files?.length || !subjectId) return;

    setBusy(true);
    setMessage("");

    try {
      for (const file of Array.from(files)) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${subjectId}/${category}/${crypto.randomUUID()}-${safeName}`;

        const { error: storageError } = await supabase.storage
          .from("bca-resources")
          .upload(path, file, {
            upsert: false,
            contentType: file.type || "application/octet-stream"
          });

        if (storageError) throw storageError;

        const { error: dbError } = await supabase
          .from("resources")
          .insert({
            subject_id: subjectId,
            category,
            title: title.trim() || file.name,
            description: description.trim() || null,
            file_path: path,
            file_name: file.name,
            mime_type: file.type || "application/octet-stream",
            size_bytes: file.size
          });

        if (dbError) {
          await supabase.storage.from("bca-resources").remove([path]);
          throw dbError;
        }
      }

      setMessage(`${files.length} file(s) uploaded successfully.`);
      setFiles(null);
      setTitle("");
      setDescription("");
      await load();

    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function removeResource(r: Resource) {
    if (!confirm(`Delete "${r.title}" permanently?`)) return;

    const { error } = await supabase
      .from("resources")
      .delete()
      .eq("id", r.id);

    if (error) {
      alert(error.message);
      return;
    }

    const { error: storageError } = await supabase.storage
      .from("bca-resources")
      .remove([r.file_path]);

    if (storageError) {
      alert("Database entry deleted, but storage cleanup failed: " + storageError.message);
    }

    await load();
  }

  if (user === null) {
    return (
      <main className="min-h-screen bg-grid">
        <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6">
          <Brand />
          <Link href="/" className="text-sm text-emerald-100/50">
            Back to library
          </Link>
        </header>

        <div className="mx-auto max-w-md px-5 pt-16">
          <div className="glass rounded-3xl p-7">
            <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-300/10 text-emerald-300">
              <ShieldCheck size={26} />
            </div>

            <p className="text-xs uppercase tracking-[.2em] text-emerald-300">
              Restricted area
            </p>

            <h1 className="display mt-2 text-3xl font-bold">
              Admin sign in
            </h1>

            <p className="mt-2 text-sm text-emerald-100/45">
              Only the authorised administrator can manage the vault.
            </p>

            <form onSubmit={signIn} className="mt-7 space-y-4">
              <label className="block text-xs text-emerald-100/55">
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  placeholder={ADMIN_EMAIL}
                />
              </label>

              <label className="block text-xs text-emerald-100/55">
                Password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                  placeholder="Your Supabase password"
                />
              </label>

              <button
                disabled={busy}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm"
              >
                {busy
                  ? <LoaderCircle className="animate-spin" size={16} />
                  : <LogIn size={16} />}
                Sign in
              </button>
            </form>

            {message && (
              <p className="mt-4 text-sm text-rose-300">{message}</p>
            )}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-grid">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6">
        <Brand />

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-emerald-100/40 sm:block">
            {user}
          </span>

          <button
            onClick={signOut}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 pb-20 pt-8">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">
          Control room
        </p>

        <h1 className="display mt-2 text-4xl font-bold">
          Admin dashboard<span className="text-emerald-300">.</span>
        </h1>

        <p className="mt-2 text-sm text-emerald-100/45">
          Manage subjects and keep the resource vault organised.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat icon={<BookOpen />} label="Subjects" value={subjects.length} />
          <Stat icon={<FileText />} label="Resources" value={resources.length} />
          <Stat
            icon={<Database />}
            label="Stored file size"
            value={`${(resources.reduce((a, r) => a + r.size_bytes, 0) / 1048576).toFixed(1)} MB`}
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* SUBJECT MANAGEMENT */}
          <div className="glass rounded-2xl p-5">
            <h2 className="display text-xl font-bold">Subject names</h2>

            <p className="mt-1 text-xs text-emerald-100/40">
              Rename any of your 20 subject spaces.
            </p>

            <div className="mt-5 space-y-3">
              {subjects.map((s, i) => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className="w-7 text-xs text-emerald-300/50">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <input
                    defaultValue={s.name}
                    key={`${s.id}-${s.name}`}
                    id={`sub-${s.id}`}
                    className="input min-w-0 flex-1 rounded-lg px-3 py-2 text-sm"
                  />

                  <button
                    onClick={() => {
                      const el = document.getElementById(`sub-${s.id}`) as HTMLInputElement;
                      rename(s.id, el.value);
                    }}
                    className="rounded-lg border border-emerald-300/20 p-2 text-emerald-300"
                  >
                    <Pencil size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* UPLOAD MANAGEMENT */}
          <div className="glass rounded-2xl p-5">
            <h2 className="display text-xl font-bold">Upload materials</h2>

            <p className="mt-1 text-xs text-emerald-100/40">
              Choose a subject, category, then add one or more files.
            </p>

            <form onSubmit={upload} className="mt-5 space-y-4">
              <label className="block text-xs text-emerald-100/55">
                1. Subject
                <select
                  value={subjectId}
                  onChange={e => setSubjectId(e.target.value)}
                  className="input mt-2 w-full rounded-xl px-3 py-3 text-sm"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>

              <label className="block text-xs text-emerald-100/55">
                2. Category
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="input mt-2 w-full rounded-xl px-3 py-3 text-sm"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.key} value={c.key}>{c.label}</option>
                  ))}
                </select>
              </label>

              <label className="block text-xs text-emerald-100/55">
                3. File title (optional)
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="input mt-2 w-full rounded-xl px-3 py-3 text-sm"
                  placeholder="Leave blank to use each filename"
                />
              </label>

              <label className="block text-xs text-emerald-100/55">
                Description (optional)
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={2}
                  className="input mt-2 w-full rounded-xl px-3 py-3 text-sm"
                  placeholder="What is this resource about?"
                />
              </label>

              <label className="block cursor-pointer rounded-2xl border border-dashed border-emerald-300/25 bg-emerald-300/[.04] p-6 text-center">
                <UploadCloud className="mx-auto mb-2 text-emerald-300" size={26} />
                <span className="text-sm font-semibold">Choose or drop files</span>
                <span className="mt-1 block text-xs text-emerald-100/35">
                  Multiple files supported · provider limits apply
                </span>
                <input
                  type="file"
                  multiple
                  onChange={e => setFiles(e.target.files)}
                  className="mt-3 block w-full text-xs text-emerald-100/50"
                />
              </label>

              {files && (
                <p className="text-xs text-emerald-200">
                  {files.length} file(s) selected
                </p>
              )}

              <button
                disabled={busy || !files?.length}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm disabled:opacity-40"
              >
                {busy
                  ? <LoaderCircle className="animate-spin" size={16} />
                  : <Plus size={16} />}
                Upload files
              </button>
            </form>

            {message && (
              <p className="mt-4 text-sm text-emerald-200">{message}</p>
            )}
          </div>
        </div>

        {/* RECENT RESOURCES WITH EDIT AND DELETE */}
        <div className="glass mt-6 rounded-2xl p-5">
          <h2 className="display text-xl font-bold">Recent resources</h2>

          <p className="mt-1 text-xs text-emerald-100/40">
            Edit or delete uploaded materials.
          </p>

          <div className="mt-4 divide-y divide-white/[.06]">
            {resources.slice(0, 12).map(r => (
              <div key={r.id} className="py-4">

                {editingId === r.id ? (
                  <form onSubmit={saveEdit} className="space-y-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[.04] p-4">

                    <p className="text-sm font-semibold text-emerald-300">
                      Edit material
                    </p>

                    <label className="block text-xs text-emerald-100/55">
                      Material title
                      <input
                        required
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        className="input mt-2 w-full rounded-lg px-3 py-2 text-sm"
                      />
                    </label>

                    <label className="block text-xs text-emerald-100/55">
                      Subject
                      <select
                        value={editSubjectId}
                        onChange={e => setEditSubjectId(e.target.value)}
                        className="input mt-2 w-full rounded-lg px-3 py-2 text-sm"
                      >
                        {subjects.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs text-emerald-100/55">
                      Category
                      <select
                        value={editCategory}
                        onChange={e => setEditCategory(e.target.value)}
                        className="input mt-2 w-full rounded-lg px-3 py-2 text-sm"
                      >
                        {CATEGORIES.map(c => (
                          <option key={c.key} value={c.key}>{c.label}</option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs text-emerald-100/55">
                      Description
                      <textarea
                        value={editDescription}
                        onChange={e => setEditDescription(e.target.value)}
                        rows={3}
                        className="input mt-2 w-full rounded-lg px-3 py-2 text-sm"
                      />
                    </label>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="btn-primary flex items-center gap-2 rounded-lg px-4 py-2 text-xs"
                      >
                        {savingEdit
                          ? <LoaderCircle className="animate-spin" size={14} />
                          : <Save size={14} />}
                        Save changes
                      </button>

                      <button
                        type="button"
                        onClick={cancelEdit}
                        disabled={savingEdit}
                        className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs"
                      >
                        <X size={14} /> Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.title}</p>
                      <p className="mt-1 truncate text-xs text-emerald-100/35">
                        {r.file_name} · {r.category.replaceAll("_", " ")}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        onClick={() => startEdit(r)}
                        title="Edit material"
                        className="rounded-lg border border-emerald-300/20 p-2 text-emerald-300 hover:bg-emerald-300/10"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        onClick={() => removeResource(r)}
                        title="Delete material"
                        className="rounded-lg border border-rose-300/15 p-2 text-rose-300/70 hover:bg-rose-300/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {resources.length === 0 && (
              <p className="py-6 text-center text-sm text-emerald-100/40">
                No resources uploaded yet.
              </p>
            )}
          </div>

          {message && (
            <p className="mt-4 text-sm text-emerald-200">{message}</p>
          )}
        </div>

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 text-sm text-emerald-100/45 hover:text-emerald-300"
        >
          <ArrowLeft size={15} /> View public library
        </Link>
      </section>
    </main>
  );
}

function Stat({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="text-emerald-300">{icon}</div>
      <p className="mt-4 text-xs text-emerald-100/40">{label}</p>
      <p className="display mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
