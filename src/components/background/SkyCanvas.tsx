"use client";

import { useEffect, useRef } from "react";
import type { SkyTarget } from "@/lib/sky/types";
import { createSkyRenderer } from "./renderer";

export function SkyCanvas({ target }: { target: SkyTarget }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef(target);

  useEffect(() => {
    targetRef.current = target;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      return createSkyRenderer(canvas, () => targetRef.current).destroy;
    } catch (error) {
      console.error(error);
      canvas.style.display = "none";
    }
  }, []);

  return (
    <div className="fixed inset-0 -z-10 bg-gradient-to-b from-sky-900 via-sky-700 to-orange-300">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-black/5 to-transparent" />
    </div>
  );
}
