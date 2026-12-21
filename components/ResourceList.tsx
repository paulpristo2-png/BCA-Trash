"use client";

import { useState } from "react";
import {
  Eye,
  FileText,
  Search,
  X,
  CalendarDays,
  HardDrive,
} from "lucide-react";
import type { Resource } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

function sizeLabel(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}

// Consistent date formatting on server and browser
function formatDate(date: string) {
  const d = new Date(date);

  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();

  return `${day}/${month}/${year}`;
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<{
    url: string;
    title: string;
  } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const filtered = resources.filter((r) =>
    `${r.title} ${r.description ?? ""} ${r.file_name}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  async function openPreview(r: Resource) {
    setLoading(r.id);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.storage
        .from("bca-resources")
        .createSignedUrl(r.file_path, 90);

      if (error || !data?.signedUrl) {
        throw error ?? new Error("Preview unavailable");
      }

      setPreview({
        url: data.signedUrl,
        title: r.title,
      });
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not open preview.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-100/35"
          size={17}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search within these materials..."
          className="input w-full rounded-2xl py-3 pl-11 pr-4 text-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <FileText
            className="mx-auto mb-3 text-emerald-300/50"
            size={28}
          />
          <p className="font-semibold">Nothing here yet</p>
          <p className="mt-1 text-sm text-emerald-100/45">
            {query
              ? "Try another search."
              : "Study materials will appear here when added."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="glass flex flex-col gap-3 rounded-2xl p-4 transition sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                  <FileText size={20} />
                </span>

                <div className="min-w-0">
                  <p className="truncate font-semibold">{r.title}</p>

                  <p className="truncate text-xs text-emerald-100/40">
                    {r.file_name}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-emerald-100/40">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={12} />
                      {formatDate(r.created_at)}
                    </span>

                    <span className="flex items-center gap-1">
                      <HardDrive size={12} />
                      {sizeLabel(r.size_bytes)}
                    </span>
                  </div>

                  {r.description && (
                    <p className="mt-2 text-sm text-emerald-50/65">
                      {r.description}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => openPreview(r)}
                disabled={loading === r.id}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-300/20 px-4 py-2 text-sm text-emerald-200 hover:bg-emerald-300/10 disabled:opacity-50"
              >
                <Eye size={15} />
                {loading === r.id ? "Opening..." : "Preview"}
              </button>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/90 p-3 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="truncate pr-4 font-semibold">{preview.title}</p>

            <button
              onClick={() => setPreview(null)}
              className="rounded-xl border border-white/15 p-2"
            >
              <X size={18} />
            </button>
          </div>

          <iframe
            title={preview.title}
            src={preview.url}
            className="min-h-0 flex-1 rounded-xl bg-white"
          />
        </div>
      )}
    </div>
  );
}