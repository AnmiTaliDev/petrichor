"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export const SURFACE = "border border-white/10 bg-slate-950/60";
export const SURFACE_RAISED = "border border-white/10 bg-slate-950/90";

export function Card({ children, className = "", delay = 0 }: CardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-3xl p-5 ${SURFACE} ${className}`}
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
