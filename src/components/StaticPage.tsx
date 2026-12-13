import Link from "next/link";
import type { ReactNode } from "react";
import { DUSK_SKY } from "@/lib/sky/defaults";
import { SkyCanvas } from "./background/SkyCanvas";

export const LINK = "underline decoration-white/40 underline-offset-2 transition-colors hover:text-white";

export function PageSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-3xl italic">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed text-white/80">{children}</div>
    </section>
  );
}

export function StaticPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <>
      <SkyCanvas target={DUSK_SKY} />
      <div className="min-h-screen bg-gradient-to-b from-slate-950/40 via-slate-950/70 to-slate-950/90">
        <div className="mx-auto max-w-3xl px-4 pb-20 sm:px-8">
          <header className="flex items-center justify-between pt-6 sm:pt-8">
            <Link href="/" className="hero-shadow font-serif text-3xl italic">
              Petrichor
            </Link>
            <nav className="flex gap-6 text-xs uppercase tracking-[0.22em] text-white/80">
              <Link href="/about" className="transition-colors hover:text-accent">
                About
              </Link>
              <Link href="/notice" className="transition-colors hover:text-accent">
                Notice
              </Link>
            </nav>
          </header>
          <h1 className="hero-shadow mt-16 font-serif text-6xl italic leading-none sm:text-7xl">{title}</h1>
          <p className="mt-6 max-w-xl text-lg text-white/90">{lead}</p>
          <div className="mt-14 flex flex-col gap-12">{children}</div>
        </div>
      </div>
    </>
  );
}
