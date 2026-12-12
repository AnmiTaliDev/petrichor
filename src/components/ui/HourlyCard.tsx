"use client";

import { motion } from "motion/react";
import { getCondition } from "@/lib/weather/conditions";
import type { Forecast } from "@/lib/weather/types";
import { formatHourLabel } from "@/lib/time";
import { formatTemperature, type Units } from "@/lib/units";
import { CardTitle, GlassCard } from "./GlassCard";
import { WeatherIcon } from "./icons";

export function HourlyCard({ forecast, units }: { forecast: Forecast; units: Units }) {
  return (
    <GlassCard delay={0.1}>
      <CardTitle>Next 24 hours</CardTitle>
      <ul className="no-scrollbar -mx-2 flex snap-x gap-1 overflow-x-auto px-2 pb-1">
        {forecast.hourly.map((hour, index) => (
          <motion.li
            key={hour.time}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 + index * 0.025 }}
            className={`flex min-w-[4.5rem] snap-start flex-col items-center gap-2 rounded-2xl px-3 py-3 ${
              index === 0 ? "bg-white/15" : ""
            }`}
          >
            <span className="text-sm text-white/75">
              {index === 0 ? "Now" : formatHourLabel(hour.time, forecast.timezone)}
            </span>
            <WeatherIcon kind={getCondition(hour.weatherCode).icon} isDay={hour.isDay} size={30} />
            <span className="text-lg">{formatTemperature(hour.temperature, units.temperature)}</span>
            <span className="h-4 text-xs text-sky-200">
              {hour.precipitationProbability >= 10 ? `${hour.precipitationProbability}%` : ""}
            </span>
          </motion.li>
        ))}
      </ul>
    </GlassCard>
  );
}
