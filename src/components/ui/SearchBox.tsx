"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type KeyboardEvent } from "react";
import { searchCities } from "@/lib/weather/api";
import type { City } from "@/lib/weather/types";
import { SURFACE, SURFACE_RAISED } from "./Card";
import { PinIcon, SearchIcon } from "./icons";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;

interface SearchResults {
  query: string;
  cities: City[];
}

function describeCity(city: City) {
  return [city.region, city.country].filter(Boolean).join(", ");
}

export function SearchBox({ onSelect, autoFocus }: { onSelect: (city: City) => void; autoFocus?: boolean }) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const [results, setResults] = useState<SearchResults>({ query: "", cities: [] });
  const trimmed = query.trim();
  const cities = results.query === trimmed ? results.cities : [];
  const open = focused && trimmed.length >= MIN_QUERY_LENGTH;

  useEffect(() => {
    if (trimmed.length < MIN_QUERY_LENGTH) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const found = await searchCities(trimmed, controller.signal);
        setResults({ query: trimmed, cities: found });
        setActive(0);
      } catch {
        if (!controller.signal.aborted) setResults({ query: trimmed, cities: [] });
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  const choose = (city: City) => {
    onSelect(city);
    setQuery("");
    setFocused(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && cities.length > 0) {
      event.preventDefault();
      setActive((active + 1) % cities.length);
    } else if (event.key === "ArrowUp" && cities.length > 0) {
      event.preventDefault();
      setActive((active - 1 + cities.length) % cities.length);
    } else if (event.key === "Enter" && cities[active]) {
      choose(cities[active]);
    } else if (event.key === "Escape") {
      setQuery("");
      event.currentTarget.blur();
    }
  };

  return (
    <div className="relative w-full">
      <div
        className={`flex items-center gap-3 rounded-full px-4 py-2.5 transition-shadow focus-within:shadow-[0_0_0_2px_rgba(255,255,255,0.45)] ${SURFACE}`}
      >
        <SearchIcon className="shrink-0 text-white/70" />
        <input
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setFocused(true);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder="Search city"
          aria-label="Search city"
          role="combobox"
          aria-expanded={open}
          aria-controls="city-results"
          autoComplete="off"
          autoFocus={autoFocus}
          className="w-full bg-transparent text-base text-white outline-none placeholder:text-white/55"
        />
      </div>
      <AnimatePresence>
        {open && (
          <motion.ul
            id="city-results"
            role="listbox"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(event) => event.preventDefault()}
            className={`absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-3xl p-2 ${SURFACE_RAISED}`}
          >
            {cities.length === 0 && (
              <li className="px-3 py-3 text-sm text-white/65">
                {results.query === trimmed ? "No cities found" : "Searching"}
              </li>
            )}
            {cities.map((city, index) => (
              <li key={`${city.latitude},${city.longitude}`} role="option" aria-selected={index === active}>
                <button
                  type="button"
                  onClick={() => choose(city)}
                  onMouseEnter={() => setActive(index)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                    index === active ? "bg-white/20" : ""
                  }`}
                >
                  <PinIcon size={18} className="shrink-0 text-white/65" />
                  <span className="min-w-0">
                    <span className="block truncate">{city.name}</span>
                    <span className="block truncate text-sm text-white/60">{describeCity(city)}</span>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
