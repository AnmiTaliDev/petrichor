"use client";

import { MotionConfig, motion } from "motion/react";
import { useState } from "react";
import { useForecast } from "@/hooks/useForecast";
import { useNow } from "@/hooks/useNow";
import { useStoredState } from "@/hooks/useStoredState";
import { serializeCity } from "@/lib/city-cookie";
import { PRESETS } from "@/lib/sky/presets";
import type { SkyTarget } from "@/lib/sky/types";
import { localHour } from "@/lib/time";
import { DEFAULT_UNITS } from "@/lib/units";
import { sceneFromCurrent } from "@/lib/weather/conditions";
import type { City } from "@/lib/weather/types";
import { SkyCanvas } from "./background/SkyCanvas";
import { Header } from "./Header";
import { Welcome } from "./Welcome";
import { DailyCard } from "./ui/DailyCard";
import { DetailTiles } from "./ui/DetailTiles";
import { SURFACE, Card } from "./ui/Card";
import { Hero } from "./ui/Hero";
import { HourlyCard } from "./ui/HourlyCard";
import type { Simulation } from "./ui/SimulatorPanel";

const LOADING_SKY: SkyTarget = {
  hour: 17.6,
  sunrise: 7,
  sunset: 18.5,
  cloud: 0.35,
  rain: 0,
  snow: 0,
  fog: 0,
  storm: 0,
};

const LIVE: Simulation = { hour: null, preset: null };

function LoadingSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
      <div className="flex flex-col gap-4 lg:col-span-7 lg:gap-6">
        <div className="flex animate-pulse flex-col gap-4 px-1 py-4">
          <div className="h-5 w-48 rounded-full bg-white/20" />
          <div className="h-36 w-64 rounded-3xl bg-white/15" />
          <div className="h-6 w-40 rounded-full bg-white/20" />
        </div>
        <Card className="h-44 animate-pulse">{null}</Card>
      </div>
      <div className="lg:col-span-5">
        <Card className="h-full min-h-80 animate-pulse">{null}</Card>
      </div>
    </div>
  );
}

export function WeatherApp({ initialCity }: { initialCity: City | null }) {
  const [city, setCity] = useState(initialCity);
  const [units, setUnits] = useStoredState("petrichor.units", DEFAULT_UNITS);
  const [simulation, setSimulation] = useState<Simulation>(LIVE);
  const [notice, setNotice] = useState<string | null>(null);
  const now = useNow();

  const { data: forecast, loading, error, retry } = useForecast(city);

  const selectCity = (next: City) => {
    setNotice(null);
    setSimulation(LIVE);
    setCity(next);
    document.cookie = serializeCity(next);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setNotice("Geolocation is not supported by this browser");
      return;
    }
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      (position) =>
        selectCity({
          name: "Current location",
          country: "",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      (failure) =>
        setNotice(
          failure.code === failure.PERMISSION_DENIED
            ? "Location access was denied"
            : "Could not determine your location",
        ),
      { timeout: 10000 },
    );
  };

  if (!city) {
    return (
      <MotionConfig reducedMotion="user">
        <SkyCanvas target={LOADING_SKY} />
        <Welcome notice={notice} onSelectCity={selectCity} onLocate={locate} />
      </MotionConfig>
    );
  }

  let target = LOADING_SKY;
  let realHour = LOADING_SKY.hour;
  let sunrise = LOADING_SKY.sunrise;
  let sunset = LOADING_SKY.sunset;

  if (forecast) {
    const offset = forecast.utcOffsetSeconds;
    realHour = localHour(now / 1000, offset);
    sunrise = localHour(forecast.daily[0].sunrise, offset);
    sunset = localHour(forecast.daily[0].sunset, offset);
    const scene = simulation.preset ? PRESETS[simulation.preset].scene : sceneFromCurrent(forecast.current);
    target = { ...scene, hour: simulation.hour ?? realHour, sunrise, sunset };
  }

  const showContent = forecast && !loading;

  return (
    <MotionConfig reducedMotion="user">
      <SkyCanvas target={target} />
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-8">
        <Header
          units={units}
          simulation={simulation}
          realHour={realHour}
          sunrise={sunrise}
          sunset={sunset}
          onSelectCity={selectCity}
          onLocate={locate}
          onUnitsChange={setUnits}
          onSimulationChange={setSimulation}
        />

        {(simulation.hour !== null || simulation.preset !== null) && (
          <button
            type="button"
            onClick={() => setSimulation(LIVE)}
            className={`self-start rounded-full px-4 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${SURFACE}`}
          >
            Sky simulation is on · Back to live
          </button>
        )}

        {notice && (
          <div role="status" className={`self-start rounded-full px-4 py-2 text-sm ${SURFACE}`}>
            {notice}
          </div>
        )}

        <main className="flex-1">
          {error && !showContent && (
            <Card className="mx-auto max-w-md text-center">
              <p className="text-lg">Weather data is unavailable</p>
              <p className="mt-1 text-sm text-white/65">{error}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-4 rounded-full bg-white/20 px-5 py-2 outline-none transition-colors hover:bg-white/30 focus-visible:ring-2 focus-visible:ring-white/60"
              >
                Try again
              </button>
            </Card>
          )}
          {!error && !showContent && <LoadingSkeleton />}
          {showContent && (
            <div key={`${city.latitude},${city.longitude}`} className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
              <div className="flex min-w-0 flex-col gap-4 lg:col-span-7 lg:gap-6">
                <Hero city={city} forecast={forecast} units={units} now={now} />
                <HourlyCard forecast={forecast} units={units} />
              </div>
              <div className="lg:col-span-5">
                <DailyCard forecast={forecast} units={units} />
              </div>
              <div className="lg:col-span-12">
                <DetailTiles forecast={forecast} units={units} now={now} />
              </div>
            </div>
          )}
        </main>

        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="pb-2 text-center text-sm text-white/60"
        >
          Weather data by{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-white/40 underline-offset-2 hover:text-white"
          >
            Open-Meteo.com
          </a>
        </motion.footer>
      </div>
    </MotionConfig>
  );
}
