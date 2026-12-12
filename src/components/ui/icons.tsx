import type { ReactNode, SVGProps } from "react";
import type { IconKind } from "@/lib/weather/conditions";

const CLOUD_PATH = "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z";
const SUN_COLOR = "#FFD166";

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
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Sun({ cx = 12, cy = 12, r = 4.2 }: { cx?: number; cy?: number; r?: number }) {
  const rays = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    const inner = r + 2.2;
    const outer = r + 4.2;
    return (
      <line
        key={index}
        x1={cx + Math.cos(angle) * inner}
        y1={cy + Math.sin(angle) * inner}
        x2={cx + Math.cos(angle) * outer}
        y2={cy + Math.sin(angle) * outer}
        stroke={SUN_COLOR}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    );
  });
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={SUN_COLOR} />
      {rays}
    </>
  );
}

function Moon({ transform }: { transform?: string }) {
  return <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="#E6ECFF" transform={transform} />;
}

function Cloud({ transform }: { transform?: string }) {
  return (
    <path
      d={CLOUD_PATH}
      fill="rgba(255,255,255,0.92)"
      stroke="rgba(255,255,255,0.95)"
      strokeWidth="1"
      strokeLinejoin="round"
      transform={transform}
    />
  );
}

const CLOUD_HIGH = "translate(2.4 0) scale(0.8)";

function Drops() {
  return (
    <g stroke="#8EC5FF" strokeWidth="1.8" strokeLinecap="round">
      <line x1="8" y1="17.5" x2="7" y2="20.5" />
      <line x1="12.5" y1="17.5" x2="11.5" y2="22" />
      <line x1="17" y1="17.5" x2="16" y2="20.5" />
    </g>
  );
}

export function WeatherIcon({
  kind,
  isDay = true,
  size = 24,
  className,
}: IconProps & { kind: IconKind; isDay?: boolean }) {
  let body: ReactNode;
  switch (kind) {
    case "clear":
      body = isDay ? <Sun /> : <Moon />;
      break;
    case "partly":
      body = (
        <>
          {isDay ? <Sun cx={8} cy={8} r={3.2} /> : <Moon transform="translate(-6 -6) scale(0.8)" />}
          <Cloud transform="translate(5 5.5) scale(0.7)" />
        </>
      );
      break;
    case "cloudy":
      body = <Cloud />;
      break;
    case "fog":
      body = (
        <>
          <Cloud transform="translate(2.4 -1) scale(0.8)" />
          <g stroke="rgba(255,255,255,0.85)" strokeWidth="1.8" strokeLinecap="round">
            <line x1="4" y1="18" x2="20" y2="18" />
            <line x1="7" y1="21.5" x2="17" y2="21.5" />
          </g>
        </>
      );
      break;
    case "drizzle":
      body = (
        <>
          <Cloud transform={CLOUD_HIGH} />
          <g stroke="#8EC5FF" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0.1 3">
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
          <Cloud transform={CLOUD_HIGH} />
          <Drops />
        </>
      );
      break;
    case "snow":
      body = (
        <>
          <Cloud transform={CLOUD_HIGH} />
          <g fill="#FFFFFF">
            <circle cx="8" cy="19" r="1.3" />
            <circle cx="12.5" cy="21" r="1.3" />
            <circle cx="17" cy="19" r="1.3" />
          </g>
        </>
      );
      break;
    case "storm":
      body = (
        <>
          <Cloud transform="translate(2.4 -0.5) scale(0.8)" />
          <polygon points="12.8 14.5 9 20 12 20 11 24 16 17.5 13 17.5 14.5 14.5" fill={SUN_COLOR} />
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

function StrokeSvg({ children, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  const { size = 20, ...rest } = props;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

type UiIconProps = { size?: number; className?: string };

export function SearchIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </StrokeSvg>
  );
}

export function PinIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </StrokeSvg>
  );
}

export function LocateIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" />
      <line x1="12" y1="1" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="1" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="23" y2="12" />
    </StrokeSvg>
  );
}

export function SlidersIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </StrokeSvg>
  );
}

export function SimulateIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
    </StrokeSvg>
  );
}

export function WindIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
    </StrokeSvg>
  );
}

export function DropIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </StrokeSvg>
  );
}

export function GaugeIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <path d="M12 14l4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </StrokeSvg>
  );
}

export function EyeIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </StrokeSvg>
  );
}

export function UvIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.9" y1="4.9" x2="7" y2="7" />
      <line x1="17" y1="17" x2="19.1" y2="19.1" />
      <line x1="4.9" y1="19.1" x2="7" y2="17" />
      <line x1="17" y1="7" x2="19.1" y2="4.9" />
    </StrokeSvg>
  );
}

export function SunriseIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <path d="M17 18a5 5 0 0 0-10 0" />
      <line x1="12" y1="2" x2="12" y2="9" />
      <line x1="4.22" y1="10.22" x2="5.64" y2="11.64" />
      <line x1="1" y1="18" x2="3" y2="18" />
      <line x1="21" y1="18" x2="23" y2="18" />
      <line x1="18.36" y1="11.64" x2="19.78" y2="10.22" />
      <line x1="23" y1="22" x2="1" y2="22" />
      <polyline points="8 6 12 2 16 6" />
    </StrokeSvg>
  );
}

export function ArrowIcon(props: UiIconProps) {
  return (
    <StrokeSvg {...props}>
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </StrokeSvg>
  );
}
