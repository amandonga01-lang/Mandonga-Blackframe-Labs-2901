"use client";
import { useEffect, useRef, useState } from "react";
import Horizon from "./Horizon";

/**
 * The logo's black hole, rendered live in a small WebGL fragment shader (no libraries):
 * a turbulent accretion disk with differential rotation and Doppler brightening, the lensed
 * image of the far side wrapping over and under the shadow, a thin photon ring, and the
 * brand's frame line cutting through it. Pauses off-screen; one still frame for reduced motion.
 * The CSS <Horizon /> stays underneath as the instant first paint and the no-WebGL fallback.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uTilt;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.07 + 17.1; a *= 0.5; }
  return v;
}
float sq(float x){ return x * x; }

// Gas texture of the disk at radius rr (in shadow radii) and angle ang. Inner gas orbits faster.
float gas(float rr, float ang, float t){
  float spin = t * 0.75 / rr;
  float big = fbm(vec2(rr * 2.6, ang * 3.0 - spin));
  float lanes = fbm(vec2(rr * 13.0, ang * 1.6 - spin * 1.25));
  float grain = noise(vec2(rr * 55.0, ang * 9.0 - spin * 1.6));
  return (0.3 + 1.0 * big) * (0.45 + 0.85 * lanes) * (0.8 + 0.4 * grain);
}
float heat(float rr, float inner){ return pow(inner / max(rr, inner), 1.8); }

// Temperature ramp: deep violet -> brand violet -> lavender -> white-hot.
vec3 ramp(float x){
  vec3 c = mix(vec3(0.09, 0.03, 0.30), vec3(0.482, 0.361, 1.0), smoothstep(0.0, 0.35, x));
  c = mix(c, vec3(0.80, 0.74, 1.0), smoothstep(0.35, 0.75, x));
  return mix(c, vec3(1.0, 0.98, 1.0), smoothstep(0.75, 1.1, x));
}

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float a = -0.13 + uTilt.x * 0.04;
  float ca = cos(a), sa = sin(a);
  p = mat2(ca, sa, -sa, ca) * p;
  float R = 0.2;
  float d = length(p);
  float lr = d / R;
  float th = atan(p.y, p.x);
  float t = uTime;
  float shadow = smoothstep(0.985, 1.0, lr);

  // Background: stars and a faint nebula, both bent around the hole.
  vec2 pw = p * (1.0 + 1.8 * R * R / max(d * d, 1e-4));
  vec2 sp = pw * 80.0;
  float sh = hash(floor(sp));
  float star = step(0.994, sh) * smoothstep(0.5, 0.0, length(fract(sp) - 0.5)) * (0.4 + 0.6 * fract(sh * 91.0));
  float neb = fbm(pw * 2.2 + vec2(t * 0.006, 0.0));
  vec3 col = vec3(0.10, 0.05, 0.28) * smoothstep(0.45, 0.95, neb) * 0.55;
  col += vec3(star) * 0.55 * smoothstep(1.5, 3.0, lr);
  col *= shadow;

  // Accretion disk, nearly edge-on.
  float incl = 0.17 + uTilt.y * 0.03;
  vec2 q = vec2(p.x, p.y / incl) / R;
  float rr = length(q);
  float phi = atan(q.y, q.x);
  float inner = 1.45, outer = 5.6;
  float front = step(q.y, 0.0);
  float dop = 1.0 + 1.0 * (-p.x / (abs(p.x) + R * 1.1));          // approaching (left) side beams brighter
  float emis = 0.0;
  float band = smoothstep(inner, inner + 0.12, rr) * (1.0 - smoothstep(inner + 0.5, outer, rr));
  if (band > 0.0) emis = band * gas(rr, phi, t) * heat(rr, inner) * dop * 1.6 * mix(shadow, 1.0, front);

  // Light from the far side of the disk, lensed into an arc over the top and a thinner one underneath.
  float top = smoothstep(-0.25, 0.25, sin(th));
  float width = mix(0.32, 0.72, top);
  float arcBand = smoothstep(1.035, 1.075, lr) * (1.0 - smoothstep(1.1, 1.1 + width, lr));
  float arc = 0.0;
  if (arcBand > 0.0) {
    float rl = inner + (lr - 1.05) * 5.5;
    arc = arcBand * pow(abs(sin(th)), 0.45) * gas(rl, th, t) * heat(rl, inner)
        * (1.0 + 0.7 * (-cos(th))) * mix(0.55, 1.35, top);
  }

  // Photon rings: a razor-thin hot circle and a fainter secondary image just outside it.
  float ring = exp(-sq((lr - 1.012) * 38.0)) * 1.6 + exp(-sq((lr - 1.055) * 60.0)) * 0.35 + exp(-sq((lr - 1.03) * 6.0)) * 0.25;
  // Bloom: soft light hugging the disk plane and the hole.
  float bloom = 0.35 * exp(-abs(p.y) / (R * 0.28)) * smoothstep(outer * R, R * 0.8, abs(p.x)) * dop
              + 0.22 * exp(-max(lr - 1.0, 0.0) * 1.4);

  float I = (arc + ring) * shadow + emis + bloom * shadow;
  vec3 light = ramp(min(I, 1.2)) * I * 1.35;
  light *= mix(vec3(0.82, 0.78, 1.12), vec3(1.06, 1.02, 1.0), clamp(dop * 0.5, 0.0, 1.0));   // beaming tint
  col += light;
  col = 1.0 - exp(-col * 1.6);                                    // filmic tone map

  // The frame line from the logo.
  float line = exp(-sq(p.y * 650.0)) * smoothstep(R * 6.0, R * 1.2, abs(p.x));
  col += vec3(line) * 0.9;

  // Fade the canvas edges into the page.
  vec2 e = gl_FragCoord.xy / uRes;
  col *= smoothstep(0.0, 0.14, e.x) * smoothstep(0.0, 0.14, 1.0 - e.x) * smoothstep(0.0, 0.16, e.y) * smoothstep(0.0, 0.16, 1.0 - e.y);
  vec3 ink = vec3(13.0 / 255.0);
  gl_FragColor = vec4(ink + col * (1.0 - ink), 1.0);
}`;

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

export default function BlackHole({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const c = canvas.current!;
    const gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    c.addEventListener("webglcontextlost", () => setLive(false));
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uTilt = gl.getUniformLocation(prog, "uTilt");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, fine ? 1.25 : 1);
    const size = () => {
      const r = c.getBoundingClientRect();
      c.width = Math.max(1, Math.round(r.width * dpr));
      c.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, c.width, c.height);
    };
    size();
    const ro = new ResizeObserver(() => { size(); if (still || !running) draw(performance.now()); });
    ro.observe(c);

    // Gentle parallax: the disk tilts a touch toward the pointer.
    let tx = 0, ty = 0, mx = 0, my = 0;
    const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
    if (fine && !still) window.addEventListener("pointermove", onMove, { passive: true });

    const t0 = performance.now();
    let raf = 0, running = false, first = true;
    function draw(now: number) {
      tx += (mx - tx) * 0.04;
      ty += (my - ty) * 0.04;
      gl!.uniform2f(uRes, c.width, c.height);
      gl!.uniform1f(uTime, still ? 12 : (now - t0) / 1000);
      gl!.uniform2f(uTilt, tx, ty);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (first) { first = false; setLive(true); }
    }
    const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
    const start = () => { if (!running && !still && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(wrap.current!);
    const onVis = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", onVis);
    draw(performance.now());

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      // No loseContext(): React may re-run this effect on the same canvas, and a lost context cannot be revived.
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className={className.includes("absolute") ? className : `relative ${className}`}>
      <Horizon className={`absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ${live ? "opacity-0" : "opacity-100"}`} />
      <canvas ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${live ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
