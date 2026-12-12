"use client";

import { motion } from "motion/react";
import { getCondition } from "@/lib/weather/conditions";
import type { Forecast } from "@/lib/weather/types";
import { formatWeekday } from "@/lib/time";
import { formatTemperature, type Units } from "@/lib/units";
import { CardTitle, GlassCard } from "./GlassCard";
import { WeatherIcon } from "./icons";

export function DailyCard({ forecast, units }: { forecast: Forecast; units: Units }) {
  const weekMin = Math.min(...forecast.daily.map((day) => day.temperatureMin));
  const weekMax = Math.max(...forecast.daily.map((day) => day.temperatureMax));
  const range = Math.max(weekMax - weekMin, 1);

  return (
    <GlassCard delay={0.2} className="flex h-full flex-col">
      <CardTitle>7-day forecast</CardTitle>
      <ul className="flex flex-1 flex-col justify-between gap-1">
        {forecast.daily.map((day, index) => {
          const left = ((day.temperatureMin - weekMin) / range) * 100;
          const width = ((day.temperatureMax - day.temperatureMin) / range) * 100;
          return (
            <li key={day.time} className="grid grid-cols-[3rem_2.25rem_2.5rem_1fr] items-center gap-2 py-1.5">
              <span className="text-white/90">
                {index === 0 ? "Today" : formatWeekday(day.time, forecast.timezone)}
              </span>
              <WeatherIcon kind={getCondition(day.weatherCode).icon} size={28} />
              <span className="text-xs text-sky-200">
                {day.precipitationProbabilityMax >= 10 ? `${day.precipitationProbabilityMax}%` : ""}
              </span>
              <div className="flex items-center gap-2">
                <span className="w-9 text-right text-white/65 tabular-nums">
                  {formatTemperature(day.temperatureMin, units.temperature)}
                </span>
                <div className="relative h-1.5 flex-1 rounded-full bg-black/20">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(width, 6)}%` }}
                    transition={{ duration: 0.9, delay: 0.4 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    style={{ left: `${left}%` }}
                    className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-300 to-amber-300"
                  />
                </div>
                <span className="w-9 tabular-nums">{formatTemperature(day.temperatureMax, units.temperature)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </GlassCard>
  );
}
