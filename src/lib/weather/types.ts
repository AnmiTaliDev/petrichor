export interface City {
  name: string;
  region?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  time: number;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
}

export interface HourlyPoint {
  time: number;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
  isDay: boolean;
}

export interface DailyPoint {
  time: number;
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
  sunrise: number;
  sunset: number;
  uvIndexMax: number;
  precipitationProbabilityMax: number;
}

export interface Forecast {
  timezone: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}
