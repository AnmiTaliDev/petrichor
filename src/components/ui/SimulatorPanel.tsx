"use client";

import { PRESET_KEYS, PRESETS } from "@/lib/sky/presets";
import type { PresetKey } from "@/lib/sky/types";
import { formatHours } from "@/lib/time";

export interface Simulation {
  hour: number | null;
  preset: PresetKey | null;
}

interface SimulatorPanelProps {
  simulation: Simulation;
  realHour: number;
  sunrise: number;
  sunset: number;
  onChange: (simulation: Simulation) => void;
}

const chip =
  "rounded-full px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60";

export function SimulatorPanel({ simulation, realHour, sunrise, sunset, onChange }: SimulatorPanelProps) {
  const hour = simulation.hour ?? realHour;
  const times = [
    { label: "Dawn", hour: sunrise },
    { label: "Noon", hour: (sunrise + sunset) / 2 },
    { label: "Sunset", hour: sunset - 0.4 },
    { label: "Night", hour: 1 },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-3 flex items-baseline justify-between text-[11px] uppercase tracking-[0.22em] text-white/55">
          <label htmlFor="sim-hour">Time of day</label>
          <span className="text-sm tracking-normal text-accent tabular-nums">{formatHours(hour)}</span>
        </div>
        <input
          id="sim-hour"
          type="range"
          min={0}
          max={24}
          step={0.05}
          value={hour}
          onChange={(event) => onChange({ ...simulation, hour: Number(event.target.value) })}
          className="range-slider w-full"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {times.map((time) => (
            <button
              key={time.label}
              type="button"
              onClick={() => onChange({ ...simulation, hour: time.hour })}
              className={`${chip} border border-white/15 text-white/85 hover:border-white/40`}
            >
              {time.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-white/55">Weather</div>
        <div className="flex flex-wrap gap-2">
          {PRESET_KEYS.map((key) => {
            const active = simulation.preset === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...simulation, preset: active ? null : key })}
                className={`${chip} ${
                  active ? "border border-accent bg-accent/15 text-accent" : "border border-white/15 text-white/85 hover:border-white/40"
                }`}
              >
                {PRESETS[key].label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onChange({ hour: null, preset: null })}
        disabled={simulation.hour === null && simulation.preset === null}
        className={`${chip} self-start border border-white/15 text-white/85 hover:border-white/40 disabled:opacity-40`}
      >
        Back to live
      </button>
    </div>
  );
}
