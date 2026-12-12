"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchForecast } from "@/lib/weather/api";
import type { City, Forecast } from "@/lib/weather/types";

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

interface Result {
  key: string;
  data: Forecast | null;
  error: string | null;
}

export function useForecast(city: City | null) {
  const [result, setResult] = useState<Result>({ key: "", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = city ? `${city.latitude},${city.longitude},${attempt}` : "";

  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await fetchForecast(city.latitude, city.longitude, controller.signal);
        setResult({ key, data, error: null });
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : "Request failed";
        setResult((previous) => ({ key, data: previous.data, error: message }));
      }
    };

    load();
    const timer = setInterval(load, REFRESH_INTERVAL_MS);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [city, key]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return {
    data: result.data,
    loading: Boolean(city) && result.key !== key,
    error: result.key === key ? result.error : null,
    retry,
  };
}
