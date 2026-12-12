export const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_sun;
uniform vec2 u_moon;
uniform float u_cloud;
uniform float u_rain;
uniform float u_snow;
uniform float u_fog;
uniform float u_storm;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

float rainLayer(vec2 p, float scale, float speed, float seed, float density) {
  vec2 q = vec2((p.x + p.y * 0.18) * scale, p.y * scale * 0.16);
  q.y += hash11(floor(q.x) + seed) * 20.0 + u_time * speed;
  vec2 id = floor(q);
  vec2 f = fract(q);
  float live = step(1.0 - density, hash21(id + seed));
  float xp = 0.2 + 0.6 * hash21(id + seed + 3.7);
  float line = 1.0 - smoothstep(0.0, 0.04, abs(f.x - xp));
  float tail = pow(1.0 - f.y, 1.6) * smoothstep(0.0, 0.04, f.y);
  return live * line * tail;
}

float snowLayer(vec2 p, float scale, float speed, float seed, float density) {
  vec2 q = p * scale;
  q.x += sin(u_time * 0.4 + seed) * 1.2 + u_time * 0.25;
  q.y += u_time * speed;
  vec2 id = floor(q);
  vec2 f = fract(q) - 0.5;
  vec2 off = (vec2(hash21(id + seed + 1.7), hash21(id + seed + 9.2)) - 0.5) * 0.5;
  float live = step(1.0 - density, hash21(id + seed));
  float r = 0.05 + 0.07 * hash21(id + seed + 4.4);
  float d = length(f - off);
  return live * (1.0 - smoothstep(r * 0.4, r, d));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = u_time;
  float e = u_sun.z;

  float dayW = smoothstep(0.0, 0.4, e);
  float nightW = 1.0 - smoothstep(-0.3, -0.02, e);
  float twW = clamp(1.0 - dayW - nightW, 0.0, 1.0);
  float light = dayW + twW * 0.65 + nightW * 0.06;

  vec3 top = vec3(0.10, 0.30, 0.68) * dayW + vec3(0.16, 0.17, 0.40) * twW + vec3(0.015, 0.025, 0.075) * nightW;
  vec3 hor = vec3(0.52, 0.74, 0.93) * dayW + vec3(1.00, 0.50, 0.28) * twW + vec3(0.06, 0.09, 0.20) * nightW;

  float h = clamp((uv.y - 0.08) / 0.85, 0.0, 1.0);
  vec3 sky = mix(hor, top, pow(h, 0.6));

  vec2 sunP = vec2(u_sun.x * aspect, u_sun.y);
  vec2 moonP = vec2(u_moon.x * aspect, u_moon.y);
  float clearK = 1.0 - u_cloud * 0.85;
  vec3 sunCol = mix(vec3(1.0, 0.45, 0.18), vec3(1.0, 0.95, 0.80), smoothstep(0.0, 0.5, e));
  float visible = smoothstep(-0.3, 0.0, e);

  float sunDist = length((p - sunP) * vec2(1.0, 1.5));
  float glowStrength = 0.22 + 0.4 * twW;
  sky += sunCol * exp(-sunDist * 2.6) * glowStrength * clearK * visible;
  sky += sunCol * exp(-sunDist * 9.0) * 0.5 * clearK * visible;
  float band = exp(-abs(uv.y - 0.15) * 7.0) * exp(-pow((p.x - sunP.x) * 0.8, 2.0));
  sky += vec3(1.0, 0.42, 0.2) * band * twW * 0.55 * clearK;
  float discD = length(p - sunP);
  float disc = 1.0 - smoothstep(0.036, 0.042, discD);
  sky = mix(sky, mix(sunCol, vec3(1.0, 0.98, 0.92), 0.6), disc * clearK * visible);

  vec2 starGrid = p * 60.0;
  vec2 starId = floor(starGrid);
  vec2 starOff = (vec2(hash21(starId + 1.3), hash21(starId + 2.7)) - 0.5) * 0.6;
  float starD = length(fract(starGrid) - 0.5 - starOff);
  float star = step(0.985, hash21(starId)) * (1.0 - smoothstep(0.0, 0.14, starD));
  star *= 0.6 + 0.4 * sin(t * 2.0 + hash21(starId) * 60.0);
  sky += vec3(0.9, 0.95, 1.0) * star * nightW * clearK * smoothstep(0.1, 0.45, uv.y);

  vec2 md = p - moonP;
  float moonD = length(md);
  float moonVis = 1.0 - dayW;
  vec3 moonCol = vec3(0.86, 0.90, 1.0);
  float crater = 0.88 + 0.12 * noise(md * 70.0);
  sky += vec3(0.5, 0.6, 0.9) * exp(-moonD * 8.0) * 0.32 * moonVis * clearK;
  sky = mix(sky, moonCol * crater, (1.0 - smoothstep(0.030, 0.034, moonD)) * moonVis * clearK);

  float cover = u_cloud;
  float wet = max(u_rain, u_storm) * 0.8;
  vec2 cq = vec2(p.x * 1.4, uv.y * 3.4) + vec2(t * 0.012, 0.0);
  float n1 = fbm(cq);
  float thr = 0.74 - cover * 0.6;
  float dens = smoothstep(thr, thr + 0.2, n1);
  vec2 toSun = sunP - p;
  toSun = toSun / (length(toSun) + 0.001) * 0.1 * smoothstep(0.0, 0.2, length(sunP - p));
  float n2 = fbm(cq + toSun * vec2(1.4, 3.4));
  float lit = clamp(0.6 + (n1 - n2) * 4.0, 0.0, 1.0);
  lit = mix(lit, 0.55, cover * 0.5);

  vec3 litCol = mix(vec3(1.0, 0.99, 0.96), vec3(1.0, 0.72, 0.55), twW);
  vec3 shadeCol = mix(vec3(0.56, 0.62, 0.74), vec3(0.38, 0.30, 0.48), twW);
  vec3 cloudCol = mix(shadeCol, litCol, lit);
  float grayK = clamp(cover * 0.45 + wet * 0.55, 0.0, 0.9);
  cloudCol = mix(cloudCol, vec3(dot(cloudCol, vec3(0.33))) * vec3(0.78, 0.82, 0.88), grayK);
  cloudCol *= 1.0 - wet * 0.35 - cover * 0.2;
  float cloudLight = clamp(dayW + twW * 0.85, 0.0, 1.0);
  cloudCol = cloudCol * cloudLight + (vec3(0.07, 0.09, 0.15) + moonCol * exp(-moonD * 3.0) * 0.12) * nightW * (0.6 + 0.4 * lit);

  float alpha = dens * mix(smoothstep(0.1, 0.32, uv.y), 1.0, cover * cover);
  sky = mix(sky, cloudCol, alpha * 0.95);

  float wispN = fbm(vec2(p.x * 2.6 - t * 0.02, uv.y * 7.0 + 4.0));
  float wisp = smoothstep(0.55, 0.85, wispN) * (1.0 - cover) * 0.5 * smoothstep(0.25, 0.7, uv.y);
  sky = mix(sky, cloudCol, wisp);

  sky += sunCol * exp(-sunDist * 3.0) * 0.22 * cover * visible * (0.4 + 0.6 * twW);

  float haze = exp(-abs(uv.y - 0.16) * 7.0);
  sky = mix(sky, hor * 0.95 + 0.04, haze * 0.35);

  float farY = 0.13 + 0.075 * noise(vec2(p.x * 2.1, 3.0)) + 0.03 * noise(vec2(p.x * 6.0, 5.0));
  float nearY = 0.045 + 0.065 * noise(vec2(p.x * 1.3, 11.0)) + 0.022 * noise(vec2(p.x * 4.5, 13.0));
  float farM = 1.0 - smoothstep(farY - 0.003, farY + 0.003, uv.y);
  float nearM = 1.0 - smoothstep(nearY - 0.003, nearY + 0.003, uv.y);
  vec3 farCol = mix(hor, vec3(0.05, 0.09, 0.15), 0.55) * (0.35 + 0.65 * light);
  vec3 nearCol = vec3(0.025, 0.05, 0.07) * (0.3 + 0.7 * light) + hor * 0.05;
  vec3 snowCol = vec3(0.78, 0.84, 0.93) * (0.2 + 0.8 * light);
  farCol = mix(farCol, snowCol, u_snow * 0.6);
  nearCol = mix(nearCol, snowCol * 0.9, u_snow * 0.8);

  vec3 col = mix(sky, farCol, farM);
  col = mix(col, nearCol, nearM);

  if (u_fog > 0.01) {
    float f1 = fbm(vec2(p.x * 1.3 + t * 0.025, uv.y * 3.0 - t * 0.006));
    float f2 = fbm(vec2(p.x * 2.8 - t * 0.04, uv.y * 6.0 + 3.0));
    float amt = u_fog * (0.74 + 0.5 * (f1 - 0.5) + 0.25 * (f2 - 0.5)) * (1.05 - 0.3 * uv.y);
    amt = clamp(amt, 0.0, 0.96) * (1.0 - nearM * 0.35);
    vec3 fogCol = mix(vec3(0.08, 0.10, 0.14), vec3(0.64, 0.68, 0.74), clamp(light, 0.0, 1.0));
    fogCol = mix(fogCol, hor * 0.85, twW * 0.5);
    col = mix(col, fogCol, amt);
  }

  col *= 1.0 - u_rain * 0.18;

  if (u_storm > 0.01) {
    float cycle = t * 0.3;
    float k = floor(cycle);
    float dt = fract(cycle) / 0.3;
    float trig = step(0.4, hash11(k));
    float pulse = exp(-dt * 18.0) * (0.5 + 0.5 * sin(dt * 90.0)) + 0.6 * exp(-max(dt - 0.25, 0.0) * 14.0) * step(0.25, dt);
    float flash = clamp(trig * u_storm * pulse, 0.0, 1.0);
    flash *= 0.3 + 0.7 * exp(-abs(uv.x - hash11(k + 5.0)) * 1.5);
    col += vec3(0.55, 0.6, 0.85) * flash * (0.2 + 0.8 * alpha);
  }

  if (u_rain > 0.01) {
    float density = 0.14 + 0.32 * u_rain;
    float r = rainLayer(p, 55.0, 5.0, 1.0, density) * 0.35
      + rainLayer(p, 32.0, 6.5, 7.0, density) * 0.55
      + rainLayer(p, 18.0, 7.0, 13.0, density * 0.8) * 0.8;
    vec3 rainCol = vec3(0.72, 0.80, 0.95) * (0.3 + 0.7 * light) + hor * 0.1;
    col = mix(col, rainCol, clamp(r * u_rain * 1.1, 0.0, 0.85));
  }

  if (u_snow > 0.01) {
    float density = 0.3 + 0.4 * u_snow;
    float s = snowLayer(p, 40.0, 4.0, 2.0, density) * 0.5
      + snowLayer(p, 24.0, 3.6, 5.0, density) * 0.75
      + snowLayer(p, 12.0, 3.0, 9.0, density * 0.8);
    vec3 flakeCol = vec3(0.95, 0.97, 1.0) * (0.35 + 0.65 * light);
    col = mix(col, flakeCol, clamp(s, 0.0, 1.0) * 0.9 * u_snow);
  }

  float vignette = length(uv - 0.5);
  col *= 1.0 - 0.5 * smoothstep(0.35, 0.9, vignette);
  col += (hash21(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) / 200.0;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
