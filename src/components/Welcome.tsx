"use client";

import { motion } from "motion/react";
import type { City } from "@/lib/weather/types";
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
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="hero-shadow mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <span className="font-serif text-3xl italic">Petrichor</span>
      <h1 className="font-serif text-6xl italic leading-none sm:text-7xl">Which city?</h1>
      <p className="max-w-sm text-white/90">
        Enter a city to see the weather there. It is remembered on this device.
      </p>
      <div className="w-full">
        <SearchBox onSelect={onSelectCity} autoFocus />
      </div>
      <button
        type="button"
        onClick={onLocate}
        className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-white/90 outline-none transition-colors hover:text-accent focus-visible:text-accent"
      >
        <LocateIcon size={16} />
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
