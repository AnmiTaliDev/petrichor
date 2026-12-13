"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import type { Units } from "@/lib/units";
import type { City } from "@/lib/weather/types";
import { LocateIcon, SimulateIcon, SlidersIcon } from "./ui/icons";
import { SearchBox } from "./ui/SearchBox";
import { SettingsPanel } from "./ui/SettingsPanel";
import { SimulatorPanel, type Simulation } from "./ui/SimulatorPanel";
import { PANEL } from "./ui/surfaces";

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
      className={`grid h-10 w-10 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60 ${
        active ? "bg-white/20 text-white" : "text-white/85 hover:bg-white/10"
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
    <header className="relative z-20 flex flex-wrap items-center gap-x-8 gap-y-4 pt-6 sm:pt-8">
      <span className="hero-shadow font-serif text-3xl italic">Petrichor</span>

      <div className="order-last w-full sm:order-none sm:max-w-sm sm:flex-1">
        <SearchBox onSelect={props.onSelectCity} />
      </div>

      <div className="ml-auto flex gap-1">
        <IconButton label="Use my location" onClick={props.onLocate}>
          <LocateIcon size={20} />
        </IconButton>
        <IconButton label="Sky simulator" active={panel === "simulator"} onClick={() => toggle("simulator")}>
          <SimulateIcon size={20} />
        </IconButton>
        <IconButton label="Units" active={panel === "settings"} onClick={() => toggle("settings")}>
          <SlidersIcon size={20} />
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
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute right-0 top-full z-20 mt-3 w-full max-w-sm rounded-2xl p-6 ${PANEL}`}
            >
              <h2 className="mb-5 font-serif text-3xl italic">
                {panel === "settings" ? "Units" : "Sky simulator"}
              </h2>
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
