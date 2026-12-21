import Link from "next/link";
import Image from "next/image";
import { Sparkles } from "lucide-react";

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-4 group">
      <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl border border-emerald-300/20 bg-black shadow-glow transition group-hover:scale-105">
        <Image
          src="/logo.png"
          alt="BCA TRASH logo"
          fill
          priority
          sizes="72px"
          className="object-cover object-left"
        />
      </div>

      <span>
        <span className="block display text-xl font-bold tracking-tight">
          BCA TRASH <span className="text-emerald-300">🗑️</span>
        </span>

        <span className="text-[10px] uppercase tracking-[.22em] text-emerald-100/45">
          The student resource vault
        </span>
      </span>
    </Link>
  );
}

export function Tagline() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[.06] px-3 py-1.5 text-xs text-emerald-200">
      <Sparkles size={13} />
      Dump the confusion. Collect the knowledge.
    </div>
  );
}