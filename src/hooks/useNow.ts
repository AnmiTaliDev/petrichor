"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 15000;
let current = 0;

function subscribe(notify: () => void) {
  current = Date.now();
  const timer = setInterval(() => {
    current = Date.now();
    notify();
  }, TICK_MS);
  return () => clearInterval(timer);
}

function getSnapshot() {
  if (current === 0) current = Date.now();
  return current;
}

export function useNow() {
  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
