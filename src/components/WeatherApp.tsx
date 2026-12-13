"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForecast } from "@/hooks/useForecast";
import { useNow } from "@/hooks/useNow";
import { useStoredState } from "@/hooks/useStoredState";
import { serializeCity } from "@/lib/city-cookie";
import { PRESETS } from "@/lib/sky/presets";
import { DUSK_SKY } from "@/lib/sky/defaults";
import { localHour } from "@/lib/time";
import { DEFAULT_UNITS } from "@/lib/units";
import { sceneFromCurrent } from "@/lib/weather/conditions";
import type { City } from "@/lib/weather/types";
import { SkyCanvas } from "./background/SkyCanvas";
import { Header } from "./Header";
import { Welcome } from "./Welcome";
import { DailySection } from "./ui/DailySection";
import { DetailsSection } from "./ui/DetailsSection";
import { Hero } from "./ui/Hero";
import { HourlySection } from "./ui/HourlySection";
import { PANEL, PILL } from "./ui/surfaces";
import type { Simulation } from "./ui/SimulatorPanel";

const LIVE: Simulation = { hour: null, preset: null };

const PAGE = "mx-auto w-full max-w-5xl px-4 sm:px-8";

function LoadingSkeleton() {
  return (
    <div className="animate-pulse pt-12 sm:pt-20">
      <div className="h-3 w-56 rounded-full bg-white/20" />
      <div className="mt-6 h-16 w-72 rounded-xl bg-white/15 sm:h-24" />
      <div className="mt-10 h-48 w-64 rounded-2xl bg-white/10 sm:h-72" />
      <div className="mt-16 h-64 rounded-3xl bg-slate-950/50" />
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
        <SkyCanvas target={DUSK_SKY} />
        <Welcome notice={notice} onSelectCity={selectCity} onLocate={locate} />
      </MotionConfig>
    );
  }

  let target = DUSK_SKY;
  let realHour = DUSK_SKY.hour;
  let sunrise = DUSK_SKY.sunrise;
  let sunset = DUSK_SKY.sunset;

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
      <div className="flex min-h-screen flex-col">
        <div className={`${PAGE} flex flex-col gap-6`}>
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
              className={`self-start rounded-full px-4 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${PILL}`}
            >
              Sky simulation is on · Back to live
            </button>
          )}

          {notice && (
            <div role="status" className={`self-start rounded-full px-4 py-2 text-sm ${PILL}`}>
              {notice}
            </div>
          )}
        </div>

        {error && !showContent && (
          <main className={`${PAGE} flex-1`}>
            <div className={`mx-auto mt-16 max-w-md rounded-2xl p-8 text-center ${PANEL}`}>
              <p className="font-serif text-3xl italic">Weather data is unavailable</p>
              <p className="mt-2 text-sm text-white/65">{error}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-6 rounded-full bg-white/10 px-6 py-2 text-sm uppercase tracking-[0.2em] outline-none transition-colors hover:bg-white/20 hover:text-accent focus-visible:ring-2 focus-visible:ring-white/60"
              >
                Try again
              </button>
            </div>
          </main>
        )}

        {!error && !showContent && (
          <main className={`${PAGE} flex-1`}>
            <LoadingSkeleton />
          </main>
        )}

        {showContent && (
          <main key={`${city.latitude},${city.longitude}`} className="flex flex-1 flex-col">
            <div className={PAGE}>
              <Hero city={city} forecast={forecast} units={units} now={now} />
            </div>
            <div className="flex flex-1 flex-col bg-gradient-to-b from-transparent via-slate-950/70 to-slate-950/90 pt-20">
              <div className={`${PAGE} flex flex-col gap-14`}>
                <HourlySection forecast={forecast} units={units} />
                <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
                  <DailySection forecast={forecast} units={units} />
                  <DetailsSection forecast={forecast} units={units} now={now} />
                </div>
              </div>
              <AttributionFooter />
            </div>
          </main>
        )}

        {!showContent && <AttributionFooter />}
      </div>
    </MotionConfig>
  );
}

function AttributionFooter() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1 }}
      className="mt-auto pb-6 pt-14 text-center text-sm text-white/60"
    >
      <p>
        Unofficial custom client for{" "}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
          className="underline decoration-white/40 underline-offset-2 hover:text-white"
        >
          Open-Meteo.com
        </a>
      </p>
      <nav className="mt-3 flex justify-center gap-6 text-xs uppercase tracking-[0.22em]">
        <Link href="/about" className="transition-colors hover:text-accent">
          About
        </Link>
        <Link href="/notice" className="transition-colors hover:text-accent">
          Notice
        </Link>
      </nav>
    </motion.footer>
  );
}
