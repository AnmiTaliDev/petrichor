"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import type { Units } from "@/lib/units";
import type { City } from "@/lib/weather/types";
import { SURFACE_RAISED } from "./ui/Card";
import { LocateIcon, SimulateIcon, SlidersIcon } from "./ui/icons";
import { SearchBox } from "./ui/SearchBox";
import { SettingsPanel } from "./ui/SettingsPanel";
import { SimulatorPanel, type Simulation } from "./ui/SimulatorPanel";

type PanelName = "settings" | "simulator";

interface HeaderProps {
  units: Units;
  simulation: Simulation;
  realHour: number;
  sunrise: number;
  sunset: number;
  onSelectCity: (city: City) => void;
  onLocate: () => void;
  onUnitsChange: (units: Units) => void;
  onSimulationChange: (simulation: Simulation) => void;
}

function IconButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={`grid h-11 w-11 place-items-center rounded-full border border-white/10 text-white/90 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60 ${
        active ? "bg-slate-700/90" : "bg-slate-950/60 hover:bg-slate-800/80"
      }`}
    >
      {children}
    </button>
  );
}

export function Header(props: HeaderProps) {
  const [panel, setPanel] = useState<PanelName | null>(null);
  const toggle = (name: PanelName) => setPanel(panel === name ? null : name);

  return (
    <header className="relative z-20 flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2.5 pr-2 text-xl font-light tracking-wide">
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="rgba(255,255,255,0.85)" />
        </svg>
        Petrichor
      </div>

      <div className="order-last w-full sm:order-none sm:w-auto sm:max-w-md sm:flex-1">
        <SearchBox onSelect={props.onSelectCity} />
      </div>

      <div className="ml-auto flex gap-2">
        <IconButton label="Use my location" onClick={props.onLocate}>
          <LocateIcon />
        </IconButton>
        <IconButton label="Sky simulator" active={panel === "simulator"} onClick={() => toggle("simulator")}>
          <SimulateIcon />
        </IconButton>
        <IconButton label="Units" active={panel === "settings"} onClick={() => toggle("settings")}>
          <SlidersIcon />
        </IconButton>
      </div>

      <AnimatePresence>
        {panel && (
          <>
            <button
              type="button"
              aria-label="Close panel"
              className="fixed inset-0 z-10 cursor-default"
              onClick={() => setPanel(null)}
            />
            <motion.div
              key={panel}
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute right-0 top-full z-20 mt-3 w-full max-w-sm origin-top-right rounded-3xl p-5 ${SURFACE_RAISED}`}
            >
              {panel === "settings" ? (
                <SettingsPanel units={props.units} onChange={props.onUnitsChange} />
              ) : (
                <SimulatorPanel
                  simulation={props.simulation}
                  realHour={props.realHour}
                  sunrise={props.sunrise}
                  sunset={props.sunset}
                  onChange={props.onSimulationChange}
                />
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
