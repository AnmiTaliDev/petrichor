import { computeSun } from "@/lib/sky/sun";
import type { SkyTarget } from "@/lib/sky/types";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";

const MAX_PIXEL_RATIO = 1.5;
const SMOOTHING_RATE = 1.4;
const REDUCED_MOTION_SPEED = 0.25;

export interface SkyRenderer {
  destroy: () => void;
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Failed to create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Shader compilation failed");
  }
  return shader;
}

function approach(current: number, target: number, factor: number) {
  return current + (target - current) * factor;
}

function approachHour(current: number, target: number, factor: number) {
  const delta = ((((target - current + 36) % 24) + 24) % 24) - 12;
  return (current + delta * factor + 24) % 24;
}

export function createSkyRenderer(
  canvas: HTMLCanvasElement,
  readTarget: () => SkyTarget,
): SkyRenderer {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
  });
  if (!gl) throw new Error("WebGL is not available");

  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Program link failed");
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    res: gl.getUniformLocation(program, "u_res"),
    time: gl.getUniformLocation(program, "u_time"),
    sun: gl.getUniformLocation(program, "u_sun"),
    moon: gl.getUniformLocation(program, "u_moon"),
    cloud: gl.getUniformLocation(program, "u_cloud"),
    rain: gl.getUniformLocation(program, "u_rain"),
    snow: gl.getUniformLocation(program, "u_snow"),
    fog: gl.getUniformLocation(program, "u_fog"),
    storm: gl.getUniformLocation(program, "u_storm"),
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const width = Math.max(1, Math.floor(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.floor(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? REDUCED_MOTION_SPEED
    : 1;
  let state: SkyTarget | null = null;
  let clock = 0;
  let last = performance.now();
  let frame = 0;

  const render = (now: number) => {
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    clock += delta * speed;

    const target = readTarget();
    if (!state) {
      state = { ...target };
    } else {
      const factor = 1 - Math.exp(-delta * SMOOTHING_RATE);
      state.hour = approachHour(state.hour, target.hour, factor);
      state.sunrise = approach(state.sunrise, target.sunrise, factor);
      state.sunset = approach(state.sunset, target.sunset, factor);
      state.cloud = approach(state.cloud, target.cloud, factor);
      state.rain = approach(state.rain, target.rain, factor);
      state.snow = approach(state.snow, target.snow, factor);
      state.fog = approach(state.fog, target.fog, factor);
      state.storm = approach(state.storm, target.storm, factor);
    }

    const sun = computeSun(state.hour, state.sunrise, state.sunset);
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, clock);
    gl.uniform3f(uniforms.sun, sun.sunX, sun.sunY, sun.elevation);
    gl.uniform2f(uniforms.moon, sun.moonX, sun.moonY);
    gl.uniform1f(uniforms.cloud, state.cloud);
    gl.uniform1f(uniforms.rain, state.rain);
    gl.uniform1f(uniforms.snow, state.snow);
    gl.uniform1f(uniforms.fog, state.fog);
    gl.uniform1f(uniforms.storm, state.storm);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    frame = requestAnimationFrame(render);
  };
  frame = requestAnimationFrame(render);

  return {
    destroy: () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    },
  };
}
