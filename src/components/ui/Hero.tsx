"use client";

import { motion } from "motion/react";
import { getCondition } from "@/lib/weather/conditions";
import type { City, Forecast } from "@/lib/weather/types";
import { formatClock, formatLongDate } from "@/lib/time";
import { convertTemperature, formatTemperature, type Units } from "@/lib/units";
import { AnimatedNumber } from "./AnimatedNumber";
import { PinIcon, WeatherIcon } from "./icons";

interface HeroProps {
  city: City;
  forecast: Forecast;
  units: Units;
  now: number;
}

export function Hero({ city, forecast, units, now }: HeroProps) {
  const { current, daily, timezone } = forecast;
  const condition = getCondition(current.weatherCode);
  const today = daily[0];
  const epoch = now / 1000;
  const place = [city.name, city.country].filter(Boolean).join(", ");

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="hero-shadow flex flex-col justify-center px-1 py-4"
    >
      <div className="flex items-center gap-2 text-lg text-white/90">
        <PinIcon size={18} />
        <span>{place}</span>
      </div>
      <div className="mt-1 text-white/90">
        {formatLongDate(epoch, timezone)} · {formatClock(epoch, timezone)}
      </div>

      <div className="mt-6 flex items-start gap-4">
        <div className="text-[7.5rem] font-extralight leading-[0.85] tracking-tight sm:text-[10rem]">
          <AnimatedNumber value={convertTemperature(current.temperature, units.temperature)} />
          <span className="text-white/90">°</span>
        </div>
        <WeatherIcon
          kind={condition.icon}
          isDay={current.isDay}
          size={72}
          className="mt-2 shrink-0 drop-shadow-[0_4px_16px_rgba(0,0,0,0.25)] sm:size-24"
        />
      </div>

      <div className="mt-4 text-2xl font-light">{condition.label}</div>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-white/90">
        <span>Feels like {formatTemperature(current.apparentTemperature, units.temperature)}</span>
        <span>
          H {formatTemperature(today.temperatureMax, units.temperature)} · L{" "}
          {formatTemperature(today.temperatureMin, units.temperature)}
        </span>
      </div>
    </motion.section>
  );
}
