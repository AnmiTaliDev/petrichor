"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { Forecast } from "@/lib/weather/types";
import { formatClock } from "@/lib/time";
import {
  compassPoint,
  convertPressure,
  convertWind,
  describeUv,
  formatTemperature,
  formatVisibility,
  PRESSURE_LABELS,
  WIND_LABELS,
  type Units,
} from "@/lib/units";
import { ArrowIcon } from "./icons";
import { Section, SectionTitle } from "./Section";

interface DetailsProps {
  forecast: Forecast;
  units: Units;
  now: number;
}

function Detail({
  label,
  value,
  unit,
  note,
  children,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 py-5">
      <span className="text-[11px] uppercase tracking-[0.22em] text-white/55">{label}</span>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="font-serif text-4xl leading-none">{value}</span>
        {unit && <span className="text-sm text-white/60">{unit}</span>}
      </div>
      {note && <span className="text-sm text-white/65">{note}</span>}
      {children}
    </div>
  );
}

function Meter({ fraction }: { fraction: number }) {
  const clamped = Math.min(1, Math.max(0, fraction));
  return (
    <div className="relative mt-3 h-0.5 rounded-full bg-white/15">
      <motion.span
        initial={{ left: "0%" }}
        animate={{ left: `${clamped * 100}%` }}
        transition={{ type: "spring", duration: 1.4, bounce: 0.12 }}
        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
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

function Compass({ degrees }: { degrees: number }) {
  return (
    <div className="absolute right-0 top-5 grid h-14 w-14 place-items-center rounded-full border border-white/20">
      <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-950 px-1 text-[9px] text-white/60">
        N
      </span>
      <motion.div
        initial={{ rotate: 180 }}
        animate={{ rotate: degrees + 180 }}
        transition={{ type: "spring", duration: 1.6, bounce: 0.25 }}
        className="text-accent"
      >
        <ArrowIcon size={22} />
      </motion.div>
    </div>
  );
}

function SunArc({ forecast, now }: { forecast: Forecast; now: number }) {
  const { sunrise, sunset } = forecast.daily[0];
  const progress = (now / 1000 - sunrise) / (sunset - sunrise);
  const daytime = progress >= 0 && progress <= 1;
  const x = 100 - 90 * Math.cos(Math.PI * progress);
  const y = 60 - 50 * Math.sin(Math.PI * progress);

  return (
    <div className="flex flex-col gap-1 py-5">
      <span className="text-[11px] uppercase tracking-[0.22em] text-white/55">Sun</span>
      <svg viewBox="0 0 200 66" className="mt-2 w-full" aria-hidden="true">
        <path d="M 10 60 A 90 50 0 0 1 190 60" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
        <line x1="0" y1="60" x2="200" y2="60" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        {daytime && (
          <motion.circle
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            cx={x}
            cy={y}
            r="4"
            fill="#ebd9b4"
          />
        )}
      </svg>
      <div className="flex justify-between text-sm">
        <span>
          <span className="text-white/55">Rise </span>
          {formatClock(sunrise, forecast.timezone)}
        </span>
        <span>
          <span className="text-white/55">Set </span>
          {formatClock(sunset, forecast.timezone)}
        </span>
      </div>
    </div>
  );
}

export function DetailsSection({ forecast, units, now }: DetailsProps) {
  const { current, daily } = forecast;
  const uv = daily[0].uvIndexMax;
  const pressureState = current.pressure < 1000 ? "Low" : current.pressure > 1025 ? "High" : "Normal";
  const visibility = formatVisibility(current.visibility, units.wind);
  const visibilityState =
    current.visibility < 1000
      ? "Poor"
      : current.visibility < 5000
        ? "Moderate"
        : current.visibility < 10000
          ? "Good"
          : "Excellent";

  return (
    <Section delay={0.3}>
      <SectionTitle>Conditions</SectionTitle>
      <div className="grid grid-cols-2 gap-x-8 divide-white/10 border-y border-white/10 [&>*]:border-t [&>*]:border-white/10 [&>*:nth-child(-n+2)]:border-t-0">
        <div className="relative">
          <Detail
            label="Wind"
            value={convertWind(current.windSpeed, units.wind).toFixed(1)}
            unit={WIND_LABELS[units.wind]}
            note={`From ${compassPoint(current.windDirection)}`}
          />
          <Compass degrees={current.windDirection} />
        </div>
        <Detail
          label="Humidity"
          value={current.humidity}
          unit="%"
          note={`Dew point ${formatTemperature(dewPoint(current.temperature, current.humidity), units.temperature)}`}
        >
          <Meter fraction={current.humidity / 100} />
        </Detail>
        <Detail
          label="Pressure"
          value={Math.round(convertPressure(current.pressure, units.pressure))}
          unit={PRESSURE_LABELS[units.pressure]}
          note={pressureState}
        >
          <Meter fraction={(current.pressure - 980) / 60} />
        </Detail>
        <Detail label="UV index" value={uv.toFixed(1)} note={`${describeUv(uv)} today`}>
          <Meter fraction={uv / 11} />
        </Detail>
        <Detail
          label="Visibility"
          value={visibility.value.toFixed(visibility.value < 10 ? 1 : 0)}
          unit={visibility.unit}
          note={visibilityState}
        />
        <SunArc forecast={forecast} now={now} />
      </div>
    </Section>
  );
}
