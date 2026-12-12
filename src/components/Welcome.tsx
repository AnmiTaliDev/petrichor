"use client";

import { motion } from "motion/react";
import type { City } from "@/lib/weather/types";
import { SURFACE } from "./ui/Card";
import { LocateIcon } from "./ui/icons";
import { SearchBox } from "./ui/SearchBox";

interface WelcomeProps {
  notice: string | null;
  onSelectCity: (city: City) => void;
  onLocate: () => void;
}

export function Welcome({ notice, onSelectCity, onLocate }: WelcomeProps) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="hero-shadow mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <div className="flex items-center gap-2.5 text-xl font-light tracking-wide">
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="rgba(255,255,255,0.85)" />
        </svg>
        Petrichor
      </div>
      <h1 className="text-4xl font-light sm:text-5xl">Which city?</h1>
      <p className="text-white/90">Enter a city to see the weather there. It is remembered on this device.</p>
      <div className="w-full">
        <SearchBox onSelect={onSelectCity} autoFocus />
      </div>
      <button
        type="button"
        onClick={onLocate}
        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 outline-none transition-colors hover:bg-slate-800/80 focus-visible:ring-2 focus-visible:ring-white/60 ${SURFACE}`}
      >
        <LocateIcon size={18} />
        Use my location
      </button>
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
    </motion.main>
  );
}
