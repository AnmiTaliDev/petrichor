import type { City, Forecast } from "./types";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const HOURLY_COUNT = 24;

interface RawForecast {
  timezone: string;
  utc_offset_seconds: number;
  current: {
    time: number;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    visibility: number;
  };
  hourly: {
    time: number[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: (number | null)[];
    is_day: number[];
  };
  daily: {
    time: number[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: number[];
    sunset: number[];
    uv_index_max: (number | null)[];
    precipitation_probability_max: (number | null)[];
  };
}

interface RawGeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export async function fetchForecast(
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,visibility",
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
    wind_speed_unit: "ms",
    timeformat: "unixtime",
  });
  const response = await fetch(`${FORECAST_URL}?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Forecast request failed with status ${response.status}`);
  }
  const raw = (await response.json()) as RawForecast;

  const firstHour = Math.max(
    0,
    raw.hourly.time.findLastIndex((time) => time <= raw.current.time),
  );
  const hourly = raw.hourly.time
    .slice(firstHour, firstHour + HOURLY_COUNT)
    .map((time, offset) => {
      const index = firstHour + offset;
      return {
        time,
        temperature: raw.hourly.temperature_2m[index],
        weatherCode: raw.hourly.weather_code[index],
        precipitationProbability: raw.hourly.precipitation_probability[index] ?? 0,
        isDay: raw.hourly.is_day[index] === 1,
      };
    });

  const daily = raw.daily.time.map((time, index) => ({
    time,
    weatherCode: raw.daily.weather_code[index],
    temperatureMax: raw.daily.temperature_2m_max[index],
    temperatureMin: raw.daily.temperature_2m_min[index],
    sunrise: raw.daily.sunrise[index],
    sunset: raw.daily.sunset[index],
    uvIndexMax: raw.daily.uv_index_max[index] ?? 0,
    precipitationProbabilityMax: raw.daily.precipitation_probability_max[index] ?? 0,
  }));

  return {
    timezone: raw.timezone,
    utcOffsetSeconds: raw.utc_offset_seconds,
    current: {
      time: raw.current.time,
      temperature: raw.current.temperature_2m,
      apparentTemperature: raw.current.apparent_temperature,
      humidity: raw.current.relative_humidity_2m,
      isDay: raw.current.is_day === 1,
      precipitation: raw.current.precipitation,
      weatherCode: raw.current.weather_code,
      cloudCover: raw.current.cloud_cover,
      pressure: raw.current.pressure_msl,
      windSpeed: raw.current.wind_speed_10m,
      windDirection: raw.current.wind_direction_10m,
      visibility: raw.current.visibility,
    },
    hourly,
    daily,
  };
}

export async function searchCities(name: string, signal: AbortSignal): Promise<City[]> {
  const params = new URLSearchParams({ name, count: "6", language: "en", format: "json" });
  const response = await fetch(`${GEOCODING_URL}?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding request failed with status ${response.status}`);
  }
  const body = (await response.json()) as { results?: RawGeocodingResult[] };
  return (body.results ?? []).map((result) => ({
    name: result.name,
    region: result.admin1,
    country: result.country ?? "",
    latitude: result.latitude,
    longitude: result.longitude,
  }));
}
