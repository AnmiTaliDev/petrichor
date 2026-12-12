import type { PresetKey, SceneWeather } from "./types";

export const PRESETS: Record<PresetKey, { label: string; scene: SceneWeather }> = {
  clear: { label: "Clear", scene: { cloud: 0.05, rain: 0, snow: 0, fog: 0, storm: 0 } },
  cloudy: { label: "Cloudy", scene: { cloud: 0.8, rain: 0, snow: 0, fog: 0, storm: 0 } },
  fog: { label: "Fog", scene: { cloud: 0.6, rain: 0, snow: 0, fog: 0.9, storm: 0 } },
  drizzle: { label: "Drizzle", scene: { cloud: 0.85, rain: 0.3, snow: 0, fog: 0.15, storm: 0 } },
  rain: { label: "Rain", scene: { cloud: 0.95, rain: 0.85, snow: 0, fog: 0.1, storm: 0 } },
  storm: { label: "Storm", scene: { cloud: 1, rain: 1, snow: 0, fog: 0, storm: 1 } },
  snow: { label: "Snow", scene: { cloud: 0.85, rain: 0, snow: 0.8, fog: 0.2, storm: 0 } },
};

export const PRESET_KEYS = Object.keys(PRESETS) as PresetKey[];
