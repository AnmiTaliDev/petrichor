"use client";

import { motion } from "motion/react";
import { getCondition } from "@/lib/weather/conditions";
import type { Forecast } from "@/lib/weather/types";
import { formatWeekday } from "@/lib/time";
import { formatTemperature, type Units } from "@/lib/units";
import { WeatherIcon } from "./icons";
import { Section, SectionTitle } from "./Section";

export function DailySection({ forecast, units }: { forecast: Forecast; units: Units }) {
  const weekMin = Math.min(...forecast.daily.map((day) => day.temperatureMin));
  const weekMax = Math.max(...forecast.daily.map((day) => day.temperatureMax));
  const range = Math.max(weekMax - weekMin, 1);

  return (
    <Section delay={0.2}>
      <SectionTitle>7-day forecast</SectionTitle>
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {forecast.daily.map((day, index) => {
          const left = ((day.temperatureMin - weekMin) / range) * 100;
          const width = Math.max(((day.temperatureMax - day.temperatureMin) / range) * 100, 4);
          return (
            <li key={day.time} className="grid grid-cols-[3.5rem_1.5rem_2.25rem_1fr] items-center gap-3 py-3">
              <span className="font-serif text-xl italic">
                {index === 0 ? "Today" : formatWeekday(day.time, forecast.timezone)}
              </span>
              <WeatherIcon kind={getCondition(day.weatherCode).icon} size={22} />
              <span className="text-[11px] text-sky-200/80">
                {day.precipitationProbabilityMax >= 10 ? `${day.precipitationProbabilityMax}%` : ""}
              </span>
              <div className="flex items-center gap-3">
                <span className="w-9 text-right text-sm text-white/55">
                  {formatTemperature(day.temperatureMin, units.temperature)}
                </span>
                <div className="relative h-0.5 flex-1 rounded-full bg-white/15">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${width}%` }}
                    transition={{ duration: 0.9, delay: 0.4 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    style={{ left: `${left}%` }}
                    className="absolute inset-y-0 rounded-full bg-accent"
                  />
                </div>
                <span className="w-9 text-sm">{formatTemperature(day.temperatureMax, units.temperature)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
