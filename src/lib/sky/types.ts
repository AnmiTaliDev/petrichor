export interface SceneWeather {
  cloud: number;
  rain: number;
  snow: number;
  fog: number;
  storm: number;
}

export interface SkyTarget extends SceneWeather {
  hour: number;
  sunrise: number;
  sunset: number;
}

export type PresetKey = "clear" | "cloudy" | "fog" | "drizzle" | "rain" | "storm" | "snow";
