"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { getCondition } from "@/lib/weather/conditions";
import type { Forecast } from "@/lib/weather/types";
import { formatHourLabel } from "@/lib/time";
import { convertTemperature, formatTemperature, type Units } from "@/lib/units";
import { WeatherIcon } from "./icons";
import { Section, SectionTitle } from "./Section";

const COLUMN = 64;
const CHART_HEIGHT = 64;
const CHART_PAD = 10;

function buildCurve(points: { x: number; y: number }[]) {
  let path = `M${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1];
    const to = points[index];
    const middle = (from.x + to.x) / 2;
    path += ` C${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`;
  }
  return path;
}

function TemperatureCurve({ values }: { values: number[] }) {
  const gradientId = `curve-${useId().replace(/:/g, "")}`;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);
  const points = values.map((value, index) => ({
    x: COLUMN / 2 + index * COLUMN,
    y: CHART_PAD + ((max - value) / span) * (CHART_HEIGHT - CHART_PAD * 2),
  }));
  const line = buildCurve(points);
  const last = points[points.length - 1];
  const area = `${line} L${last.x} ${CHART_HEIGHT} L${points[0].x} ${CHART_HEIGHT} Z`;

  return (
    <svg width={values.length * COLUMN} height={CHART_HEIGHT} aria-hidden="true" className="block">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ebd9b4" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ebd9b4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={area}
        fill={`url(#${gradientId})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.6 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="#ebd9b4"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      />
      <circle cx={points[0].x} cy={points[0].y} r="3.5" fill="#ebd9b4" />
    </svg>
  );
}

export function HourlySection({ forecast, units }: { forecast: Forecast; units: Units }) {
  const temperatures = forecast.hourly.map((hour) => convertTemperature(hour.temperature, units.temperature));

  return (
    <Section delay={0.1}>
      <SectionTitle>Next 24 hours</SectionTitle>
      <div className="no-scrollbar -mx-2 overflow-x-auto px-2">
        <div style={{ width: forecast.hourly.length * COLUMN }}>
          <TemperatureCurve values={temperatures} />
          <ul className="flex">
            {forecast.hourly.map((hour, index) => (
              <motion.li
                key={hour.time}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.02 }}
                style={{ width: COLUMN }}
                className="flex flex-col items-center gap-2.5 pt-3"
              >
                <span className={`text-xs ${index === 0 ? "text-accent" : "text-white/60"}`}>
                  {index === 0 ? "Now" : formatHourLabel(hour.time, forecast.timezone)}
                </span>
                <WeatherIcon kind={getCondition(hour.weatherCode).icon} isDay={hour.isDay} size={24} />
                <span className="text-base">{formatTemperature(hour.temperature, units.temperature)}</span>
                <span className="h-3.5 text-[11px] text-sky-200/80">
                  {hour.precipitationProbability >= 10 ? `${hour.precipitationProbability}%` : ""}
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
