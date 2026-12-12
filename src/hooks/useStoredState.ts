"use client";

import { useCallback, useEffect, useState } from "react";

export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) {
        try {
          setValue({ ...initial, ...JSON.parse(stored) });
        } catch {
          window.localStorage.removeItem(key);
        }
      }
      setReady(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [key, initial]);

  const update = useCallback(
    (next: T) => {
      setValue(next);
      window.localStorage.setItem(key, JSON.stringify(next));
    },
    [key],
  );

  return [value, update, ready] as const;
}
