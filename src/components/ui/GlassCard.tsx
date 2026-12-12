"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export const GLASS_SURFACE =
  "border border-white/20 bg-gradient-to-br from-white/20 via-white/10 to-slate-900/20 shadow-[0_8px_32px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl backdrop-saturate-150";

export function GlassCard({ children, className = "", delay = 0 }: GlassCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-3xl p-5 ${GLASS_SURFACE} ${className}`}
    >
      {children}
    </motion.section>
  );
}

export function CardTitle({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-white/65">
      {icon}
      {children}
    </h2>
  );
}
