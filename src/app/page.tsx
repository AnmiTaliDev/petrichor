import { cookies } from "next/headers";
import { WeatherApp } from "@/components/WeatherApp";
import { CITY_COOKIE, parseCity } from "@/lib/city-cookie";

export default async function Page() {
  const store = await cookies();
  const city = parseCity(store.get(CITY_COOKIE)?.value);
  return <WeatherApp initialCity={city} />;
}
