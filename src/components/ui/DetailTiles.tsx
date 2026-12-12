"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { Forecast } from "@/lib/weather/types";
import { formatClock } from "@/lib/time";
import {
  compassPoint,
  convertPressure,
  convertTemperature,
  convertWind,
  describeUv,
  formatVisibility,
  PRESSURE_LABELS,
  WIND_LABELS,
  type Units,
} from "@/lib/units";
import { CardTitle, GlassCard } from "./GlassCard";
import { ArrowIcon, DropIcon, EyeIcon, GaugeIcon, SunriseIcon, UvIcon, WindIcon } from "./icons";

interface TilesProps {
  forecast: Forecast;
  units: Units;
  now: number;
}

function Value({ children, unit }: { children: ReactNode; unit?: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-4xl font-light tabular-nums">{children}</span>
      {unit && <span className="text-white/65">{unit}</span>}
    </div>
  );
}

function Meter({ fraction, gradient }: { fraction: number; gradient: string }) {
  const clamped = Math.min(1, Math.max(0, fraction));
  return (
    <div className={`relative mt-4 h-1.5 rounded-full ${gradient}`}>
      <motion.span
        initial={{ left: "0%" }}
        animate={{ left: `${clamped * 100}%` }}
        transition={{ type: "spring", duration: 1.2, bounce: 0.15 }}
        className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white/30 shadow-[0_0_8px_rgba(0,0,0,0.35)]"
      />
    </div>
  );
}

function dewPoint(celsius: number, humidity: number) {
  const a = 17.62;
  const b = 243.12;
  const gamma = Math.log(Math.max(humidity, 1) / 100) + (a * celsius) / (b + celsius);
  return (b * gamma) / (a - gamma);
}

function WindTile({ forecast, units }: TilesProps) {
  const { windSpeed, windDirection } = forecast.current;
  return (
    <GlassCard delay={0.3}>
      <CardTitle icon={<WindIcon size={16} />}>Wind</CardTitle>
      <div className="flex items-center justify-between gap-3">
        <div>
          <Value unit={WIND_LABELS[units.wind]}>{convertWind(windSpeed, units.wind).toFixed(1)}</Value>
          <div className="mt-2 text-sm text-white/65">From {compassPoint(windDirection)}</div>
        </div>
        <div className="relative grid h-20 w-20 shrink-0 place-items-center rounded-full border border-white/20 bg-black/10">
          <span className="absolute top-1 text-[10px] text-white/60">N</span>
          <motion.div
            initial={{ rotate: 180 }}
            animate={{ rotate: windDirection + 180 }}
            transition={{ type: "spring", duration: 1.4, bounce: 0.25 }}
          >
            <ArrowIcon size={30} />
          </motion.div>
        </div>
      </div>
    </GlassCard>
  );
}

function HumidityTile({ forecast, units }: TilesProps) {
  const { humidity, temperature } = forecast.current;
  const dew = convertTemperature(dewPoint(temperature, humidity), units.temperature);
  return (
    <GlassCard delay={0.35}>
      <CardTitle icon={<DropIcon size={16} />}>Humidity</CardTitle>
      <Value unit="%">{humidity}</Value>
      <div className="mt-2 text-sm text-white/65">Dew point {Math.round(dew)}°</div>
      <div className="mt-3 h-1.5 rounded-full bg-black/20">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${humidity}%` }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-sky-200 to-sky-400"
        />
      </div>
    </GlassCard>
  );
}

function PressureTile({ forecast, units }: TilesProps) {
  const { pressure } = forecast.current;
  const state = pressure < 1000 ? "Low" : pressure > 1025 ? "High" : "Normal";
  const shown = convertPressure(pressure, units.pressure);
  return (
    <GlassCard delay={0.4}>
      <CardTitle icon={<GaugeIcon size={16} />}>Pressure</CardTitle>
      <Value unit={PRESSURE_LABELS[units.pressure]}>{Math.round(shown)}</Value>
      <div className="mt-2 text-sm text-white/65">{state}</div>
      <Meter fraction={(pressure - 980) / 60} gradient="bg-gradient-to-r from-indigo-300/60 via-white/30 to-amber-300/60" />
    </GlassCard>
  );
}

function UvTile({ forecast }: TilesProps) {
  const uv = forecast.daily[0].uvIndexMax;
  return (
    <GlassCard delay={0.45}>
      <CardTitle icon={<UvIcon size={16} />}>UV index</CardTitle>
      <Value>{uv.toFixed(1)}</Value>
      <div className="mt-2 text-sm text-white/65">{describeUv(uv)} today</div>
      <Meter fraction={uv / 11} gradient="bg-gradient-to-r from-emerald-300 via-amber-300 via-60% to-fuchsia-400" />
    </GlassCard>
  );
}

function VisibilityTile({ forecast, units }: TilesProps) {
  const visibility = formatVisibility(forecast.current.visibility, units.wind);
  const meters = forecast.current.visibility;
  const state = meters < 1000 ? "Poor" : meters < 5000 ? "Moderate" : meters < 10000 ? "Good" : "Excellent";
  return (
    <GlassCard delay={0.5}>
      <CardTitle icon={<EyeIcon size={16} />}>Visibility</CardTitle>
      <Value unit={visibility.unit}>{visibility.value.toFixed(visibility.value < 10 ? 1 : 0)}</Value>
      <div className="mt-2 text-sm text-white/65">{state}</div>
    </GlassCard>
  );
}

function SunTile({ forecast, now }: TilesProps) {
  const { sunrise, sunset } = forecast.daily[0];
  const epoch = now / 1000;
  const progress = (epoch - sunrise) / (sunset - sunrise);
  const daytime = progress >= 0 && progress <= 1;
  const markerX = 100 - 90 * Math.cos(Math.PI * progress);
  const markerY = 80 - 70 * Math.sin(Math.PI * progress);
  return (
    <GlassCard delay={0.55}>
      <CardTitle icon={<SunriseIcon size={16} />}>Sun</CardTitle>
      <svg viewBox="0 0 200 92" className="w-full" aria-hidden="true">
        <path
          d="M 10 80 A 90 70 0 0 1 190 80"
          fill="none"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="2"
          strokeDasharray="3 6"
          strokeLinecap="round"
        />
        <line x1="4" y1="80" x2="196" y2="80" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        {daytime && (
          <motion.circle
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            cx={markerX}
            cy={markerY}
            r="6"
            fill="#FFD166"
            style={{ filter: "drop-shadow(0 0 8px rgba(255,209,102,0.9))" }}
          />
        )}
      </svg>
      <div className="mt-1 flex justify-between text-sm">
        <span>
          <span className="text-white/60">Rise </span>
          {formatClock(sunrise, forecast.timezone)}
        </span>
        <span>
          <span className="text-white/60">Set </span>
          {formatClock(sunset, forecast.timezone)}
        </span>
      </div>
    </GlassCard>
  );
}

export function DetailTiles(props: TilesProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <WindTile {...props} />
      <HumidityTile {...props} />
      <PressureTile {...props} />
      <UvTile {...props} />
      <VisibilityTile {...props} />
      <SunTile {...props} />
    </div>
  );
}
