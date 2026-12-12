import type { SceneWeather } from "@/lib/sky/types";
import type { CurrentWeather } from "./types";

export type IconKind = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";

export interface Condition {
  label: string;
  icon: IconKind;
  scene: SceneWeather;
}

function condition(
  label: string,
  icon: IconKind,
  cloud: number,
  extra: Partial<SceneWeather> = {},
): Condition {
  return { label, icon, scene: { cloud, rain: 0, snow: 0, fog: 0, storm: 0, ...extra } };
}

const CONDITIONS: Record<number, Condition> = {
  0: condition("Clear sky", "clear", 0.04),
  1: condition("Mostly clear", "clear", 0.2),
  2: condition("Partly cloudy", "partly", 0.5),
  3: condition("Overcast", "cloudy", 0.92),
  45: condition("Fog", "fog", 0.7, { fog: 0.85 }),
  48: condition("Freezing fog", "fog", 0.7, { fog: 0.95 }),
  51: condition("Light drizzle", "drizzle", 0.8, { rain: 0.25 }),
  53: condition("Drizzle", "drizzle", 0.85, { rain: 0.4 }),
  55: condition("Heavy drizzle", "drizzle", 0.9, { rain: 0.6 }),
  56: condition("Freezing drizzle", "drizzle", 0.9, { rain: 0.4 }),
  57: condition("Heavy freezing drizzle", "drizzle", 0.92, { rain: 0.6 }),
  61: condition("Light rain", "rain", 0.85, { rain: 0.5 }),
  63: condition("Rain", "rain", 0.92, { rain: 0.75 }),
  65: condition("Heavy rain", "rain", 1, { rain: 1 }),
  66: condition("Freezing rain", "rain", 0.92, { rain: 0.7 }),
  67: condition("Heavy freezing rain", "rain", 1, { rain: 0.95 }),
  71: condition("Light snow", "snow", 0.85, { snow: 0.4 }),
  73: condition("Snow", "snow", 0.9, { snow: 0.7 }),
  75: condition("Heavy snow", "snow", 0.95, { snow: 1 }),
  77: condition("Snow grains", "snow", 0.85, { snow: 0.5 }),
  80: condition("Light showers", "rain", 0.7, { rain: 0.5 }),
  81: condition("Showers", "rain", 0.85, { rain: 0.8 }),
  82: condition("Violent showers", "rain", 1, { rain: 1 }),
  85: condition("Light snow showers", "snow", 0.8, { snow: 0.5 }),
  86: condition("Heavy snow showers", "snow", 0.95, { snow: 0.9 }),
  95: condition("Thunderstorm", "storm", 1, { rain: 0.8, storm: 1 }),
  96: condition("Thunderstorm with hail", "storm", 1, { rain: 0.9, storm: 1 }),
  99: condition("Severe thunderstorm", "storm", 1, { rain: 1, storm: 1 }),
};

export function getCondition(code: number): Condition {
  return CONDITIONS[code] ?? CONDITIONS[3];
}

export function sceneFromCurrent(current: CurrentWeather): SceneWeather {
  const scene = getCondition(current.weatherCode).scene;
  return { ...scene, cloud: Math.max(scene.cloud, (current.cloudCover / 100) * 0.9) };
}
