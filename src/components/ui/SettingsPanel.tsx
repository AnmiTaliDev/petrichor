"use client";

import type { Units } from "@/lib/units";
import { Segmented } from "./Segmented";

export function SettingsPanel({ units, onChange }: { units: Units; onChange: (units: Units) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <Segmented
        id="temperature-unit"
        label="Temperature"
        value={units.temperature}
        onChange={(temperature) => onChange({ ...units, temperature })}
        options={[
          { value: "c", label: "°C" },
          { value: "f", label: "°F" },
        ]}
      />
      <Segmented
        id="wind-unit"
        label="Wind speed"
        value={units.wind}
        onChange={(wind) => onChange({ ...units, wind })}
        options={[
          { value: "ms", label: "m/s" },
          { value: "kmh", label: "km/h" },
          { value: "mph", label: "mph" },
        ]}
      />
      <Segmented
        id="pressure-unit"
        label="Pressure"
        value={units.pressure}
        onChange={(pressure) => onChange({ ...units, pressure })}
        options={[
          { value: "hpa", label: "hPa" },
          { value: "mmhg", label: "mmHg" },
        ]}
      />
    </div>
  );
}
