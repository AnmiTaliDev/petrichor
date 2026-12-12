const SECONDS_PER_DAY = 86400;

export function localHour(epochSeconds: number, utcOffsetSeconds: number) {
  const seconds =
    (((epochSeconds + utcOffsetSeconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  return seconds / 3600;
}

export function formatClock(epochSeconds: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(epochSeconds * 1000);
}

export function formatHourLabel(epochSeconds: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(epochSeconds * 1000);
}

export function formatWeekday(epochSeconds: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(
    epochSeconds * 1000,
  );
}

export function formatLongDate(epochSeconds: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).format(epochSeconds * 1000);
}

export function formatHours(hour: number) {
  const total = Math.round(hour * 60) % 1440;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
