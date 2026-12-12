import type { City } from "@/lib/weather/types";

export const CITY_COOKIE = "petrichor_city";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function serializeCity(city: City) {
  return `${CITY_COOKIE}=${encodeURIComponent(JSON.stringify(city))}; path=/; max-age=${MAX_AGE_SECONDS}; samesite=lax`;
}

export function parseCity(raw: string | undefined): City | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (
      typeof value.name === "string" &&
      typeof value.country === "string" &&
      Number.isFinite(value.latitude) &&
      Number.isFinite(value.longitude)
    ) {
      return {
        name: value.name,
        region: typeof value.region === "string" ? value.region : undefined,
        country: value.country,
        latitude: value.latitude,
        longitude: value.longitude,
      };
    }
  } catch {
    return null;
  }
  return null;
}
