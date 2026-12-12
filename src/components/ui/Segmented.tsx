"use client";

import { motion } from "motion/react";

interface SegmentedProps<T extends string> {
  id: string;
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ id, label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div>
      <div className="mb-1.5 text-xs uppercase tracking-[0.14em] text-white/60">{label}</div>
      <div role="radiogroup" aria-label={label} className="flex rounded-full bg-black/20 p-1">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`relative z-10 flex-1 rounded-full px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60 ${
                active ? "text-white" : "text-white/65 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={id}
                  className="absolute inset-0 -z-10 rounded-full bg-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
