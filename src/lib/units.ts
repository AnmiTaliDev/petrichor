export type TemperatureUnit = "c" | "f";
export type WindUnit = "ms" | "kmh" | "mph";
export type PressureUnit = "hpa" | "mmhg";

export interface Units {
  temperature: TemperatureUnit;
  wind: WindUnit;
  pressure: PressureUnit;
}

export const DEFAULT_UNITS: Units = { temperature: "c", wind: "ms", pressure: "hpa" };

export function convertTemperature(celsius: number, unit: TemperatureUnit) {
  return unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
}

export function signed(value: number) {
  const rounded = Math.round(value);
  return rounded < 0 ? `\u2212${Math.abs(rounded)}` : String(rounded);
}

export function formatTemperature(celsius: number, unit: TemperatureUnit) {
  return `${signed(convertTemperature(celsius, unit))}°`;
}

export function convertWind(metersPerSecond: number, unit: WindUnit) {
  if (unit === "kmh") return metersPerSecond * 3.6;
  if (unit === "mph") return metersPerSecond * 2.23694;
  return metersPerSecond;
}

export const WIND_LABELS: Record<WindUnit, string> = { ms: "m/s", kmh: "km/h", mph: "mph" };

export function convertPressure(hectopascals: number, unit: PressureUnit) {
  return unit === "mmhg" ? hectopascals * 0.750062 : hectopascals;
}

export const PRESSURE_LABELS: Record<PressureUnit, string> = { hpa: "hPa", mmhg: "mmHg" };

export function formatVisibility(meters: number, wind: WindUnit) {
  if (wind === "mph") return { value: meters / 1609.344, unit: "mi" };
  return { value: meters / 1000, unit: "km" };
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export function compassPoint(degrees: number) {
  return COMPASS[Math.round(degrees / 45) % 8];
}

export function describeUv(index: number) {
  if (index < 3) return "Low";
  if (index < 6) return "Moderate";
  if (index < 8) return "High";
  if (index < 11) return "Very high";
  return "Extreme";
}
