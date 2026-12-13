import { useId, type ReactNode } from "react";
import type { IconKind } from "@/lib/weather/conditions";

const CLOUD = "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z";
const MOON = "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z";

interface IconProps {
  size?: number;
  className?: string;
}

function Svg({ size = 24, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Sun({ cx = 12, cy = 12, r = 4 }: { cx?: number; cy?: number; r?: number }) {
  const rays = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    return (
      <line
        key={index}
        x1={cx + Math.cos(angle) * (r + 2.4)}
        y1={cy + Math.sin(angle) * (r + 2.4)}
        x2={cx + Math.cos(angle) * (r + 4.4)}
        y2={cy + Math.sin(angle) * (r + 4.4)}
      />
    );
  });
  return (
    <g className="stroke-accent">
      <circle cx={cx} cy={cy} r={r} />
      {rays}
    </g>
  );
}

function Drops() {
  return (
    <>
      <line x1="8" y1="17.5" x2="7" y2="20.5" />
      <line x1="12.5" y1="17.5" x2="11.5" y2="21.5" />
      <line x1="17" y1="17.5" x2="16" y2="20.5" />
    </>
  );
}

const HIGH_CLOUD = "translate(2.4 -1.2) scale(0.8)";

export function WeatherIcon({
  kind,
  isDay = true,
  size = 24,
  className,
}: IconProps & { kind: IconKind; isDay?: boolean }) {
  const maskId = `behind-${useId().replace(/:/g, "")}`;
  let body: ReactNode;

  switch (kind) {
    case "clear":
      body = isDay ? <Sun /> : <path d={MOON} />;
      break;
    case "partly":
      body = (
        <>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <rect width="24" height="24" fill="white" />
            <path
              d={CLOUD}
              transform="translate(5.2 5.4) scale(0.7)"
              fill="black"
              stroke="black"
              strokeWidth="4"
            />
          </mask>
          <g mask={`url(#${maskId})`}>
            {isDay ? (
              <Sun cx={8} cy={8} r={3} />
            ) : (
              <path d={MOON} transform="translate(-1 -1) scale(0.62)" />
            )}
          </g>
          <path d={CLOUD} transform="translate(5.2 5.4) scale(0.7)" />
        </>
      );
      break;
    case "cloudy":
      body = <path d={CLOUD} />;
      break;
    case "fog":
      body = (
        <>
          <path d={CLOUD} transform="translate(2.4 -2) scale(0.8)" />
          <line x1="4" y1="18" x2="20" y2="18" />
          <line x1="7" y1="21.5" x2="17" y2="21.5" />
        </>
      );
      break;
    case "drizzle":
      body = (
        <>
          <path d={CLOUD} transform={HIGH_CLOUD} />
          <g strokeDasharray="0.1 3">
            <line x1="8" y1="18" x2="8" y2="22" />
            <line x1="12" y1="18" x2="12" y2="22" />
            <line x1="16" y1="18" x2="16" y2="22" />
          </g>
        </>
      );
      break;
    case "rain":
      body = (
        <>
          <path d={CLOUD} transform={HIGH_CLOUD} />
          <Drops />
        </>
      );
      break;
    case "snow":
      body = (
        <>
          <path d={CLOUD} transform={HIGH_CLOUD} />
          <circle cx="8" cy="19.5" r="0.8" />
          <circle cx="12.5" cy="21.5" r="0.8" />
          <circle cx="17" cy="19.5" r="0.8" />
        </>
      );
      break;
    case "storm":
      body = (
        <>
          <path d={CLOUD} transform={HIGH_CLOUD} />
          <polyline className="stroke-accent" points="13 14 10 18.5 14 18.5 11.5 23" />
        </>
      );
      break;
  }

  return (
    <Svg size={size} className={className}>
      {body}
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </Svg>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </Svg>
  );
}

export function LocateIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" />
      <line x1="12" y1="1" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="1" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="23" y2="12" />
    </Svg>
  );
}

export function SlidersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </Svg>
  );
}

export function SimulateIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
    </Svg>
  );
}

export function ArrowIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </Svg>
  );
}
