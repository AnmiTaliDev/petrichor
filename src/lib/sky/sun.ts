export interface SunPosition {
  sunX: number;
  sunY: number;
  moonX: number;
  moonY: number;
  elevation: number;
}

const HORIZON_Y = 0.14;
const ARC_HEIGHT = 0.6;
const LEFT_X = 0.12;
const SPAN_X = 0.76;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function computeSun(hour: number, sunrise: number, sunset: number): SunPosition {
  const dayLength = clamp(sunset - sunrise, 1, 23);
  const peak = 0.35 + 0.65 * clamp(dayLength / 14, 0, 1);
  let elevation: number;
  let sunProgress: number;
  let moonProgress: number;

  if (hour >= sunrise && hour <= sunset) {
    const progress = (hour - sunrise) / dayLength;
    elevation = Math.sin(Math.PI * progress) * peak;
    sunProgress = progress;
    moonProgress = progress < 0.5 ? 1 : 0;
  } else {
    const elapsed = hour >= sunset ? hour - sunset : hour + 24 - sunset;
    const progress = clamp(elapsed / (24 - dayLength), 0, 1);
    elevation = -Math.sin(Math.PI * progress) * 0.8;
    sunProgress = progress < 0.5 ? 1 : 0;
    moonProgress = progress;
  }

  return {
    sunX: LEFT_X + SPAN_X * sunProgress,
    sunY: HORIZON_Y + elevation * ARC_HEIGHT,
    moonX: LEFT_X + SPAN_X * moonProgress,
    moonY: HORIZON_Y - elevation * ARC_HEIGHT,
    elevation,
  };
}
