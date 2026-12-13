"use client";

import { motion } from "motion/react";
import { getCondition } from "@/lib/weather/conditions";
import type { City, Forecast } from "@/lib/weather/types";
import { formatClock, formatLongDate } from "@/lib/time";
import {
  compassPoint,
  convertTemperature,
  convertWind,
  formatTemperature,
  WIND_LABELS,
  type Units,
} from "@/lib/units";
import { AnimatedNumber } from "./AnimatedNumber";

interface HeroProps {
  city: City;
  forecast: Forecast;
  units: Units;
  now: number;
}

const EASE = [0.22, 1, 0.36, 1] as const;

function reveal(delay: number) {
  return {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  };
}

export function Hero({ city, forecast, units, now }: HeroProps) {
  const { current, daily, timezone } = forecast;
  const condition = getCondition(current.weatherCode);
  const today = daily[0];
  const epoch = now / 1000;
  const place = [city.region && city.region !== city.name ? city.region : null, city.country]
    .filter(Boolean)
    .join(", ");
  const wind = `${convertWind(current.windSpeed, units.wind).toFixed(1)} ${WIND_LABELS[units.wind]} ${compassPoint(current.windDirection)}`;

  return (
    <section className="hero-shadow pb-14 pt-12 sm:pb-20 sm:pt-20">
      <motion.p {...reveal(0)} className="text-xs uppercase tracking-[0.26em] text-white/85">
        {formatLongDate(epoch, timezone)} · {formatClock(epoch, timezone)}
      </motion.p>
      <motion.h1 {...reveal(0.08)} className="mt-5 font-serif text-6xl italic leading-none sm:text-8xl">
        {city.name}
      </motion.h1>
      {place && (
        <motion.p {...reveal(0.14)} className="mt-3 text-sm uppercase tracking-[0.2em] text-white/75">
          {place}
        </motion.p>
      )}

      <motion.div
        {...reveal(0.2)}
        className="mt-8 flex items-start font-serif text-[9rem] leading-[0.82] sm:text-[15rem]"
      >
        <AnimatedNumber value={convertTemperature(current.temperature, units.temperature)} />
        <span className="mt-[0.06em] text-[0.38em] leading-none text-white/75">°</span>
      </motion.div>

      <motion.p {...reveal(0.3)} className="mt-8 font-serif text-4xl italic sm:text-5xl">
        {condition.label}
      </motion.p>
      <motion.ul
        {...reveal(0.38)}
        className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/90 sm:text-base"
      >
        <li>Feels like {formatTemperature(current.apparentTemperature, units.temperature)}</li>
        <li>High {formatTemperature(today.temperatureMax, units.temperature)}</li>
        <li>Low {formatTemperature(today.temperatureMin, units.temperature)}</li>
        <li>Wind {wind}</li>
      </motion.ul>
    </section>
  );
}
