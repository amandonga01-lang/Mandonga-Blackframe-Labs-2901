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
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
float sq(float x){ return x * x; }
vec3 pal(float t){
  vec3 deep = vec3(0.10, 0.04, 0.34);
  vec3 violet = vec3(0.482, 0.361, 1.0);
  vec3 lav = vec3(0.86, 0.82, 1.0);
  vec3 c = mix(deep, violet, smoothstep(0.0, 0.4, t));
  c = mix(c, lav, smoothstep(0.4, 0.78, t));
  return mix(c, vec3(1.0), smoothstep(0.78, 1.05, t));
}

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float a = -0.14 + uTilt.x * 0.04;
  float ca = cos(a), sa = sin(a);
  p = mat2(ca, sa, -sa, ca) * p;
  float R = 0.165;
  float d = length(p);
  float th = atan(p.y, p.x);
  float lr = d / R;
  float t = uTime;

  // Faint stars, pushed away from the hole.
  vec2 sp = p * 70.0;
  float star = step(0.995, hash(floor(sp))) * smoothstep(0.45, 0.0, length(fract(sp) - 0.5));
  vec3 col = vec3(star * 0.35 * smoothstep(1.6, 3.5, lr));

  // Accretion disk: the equatorial plane seen nearly edge-on.
  float incl = 0.2 + uTilt.y * 0.03;
  vec2 q = vec2(p.x, p.y / incl);
  float rd = length(q);
  float phi = atan(q.y, q.x);
  float inner = R * 1.35, outer = R * 4.6;
  float band = smoothstep(inner, inner * 1.12, rd) * (1.0 - smoothstep(inner * 1.25, outer, rd));
  float spin = t * 0.9 / (rd / R);                       // inner gas orbits faster
  float swirl = fbm(vec2(rd * 16.0, phi * 3.0 - spin));
  float lanes = fbm(vec2(rd * 70.0, phi * 1.2 - spin * 1.3));
  float emis = band * (0.35 + 0.95 * swirl) * (0.55 + 0.7 * lanes) * 1.15;
  emis *= pow(inner / max(rd, inner), 1.5);               // hotter near the hole
  emis *= 1.0 + 0.6 * (-p.x / (abs(p.x) + R * 1.5));      // approaching side brighter
  float front = step(q.y, 0.0);
  float shadow = smoothstep(R * 0.985, R * 1.005, d);
  emis *= mix(shadow, 1.0, front);                        // far side hides behind the shadow

  // Far side of the disk, bent over the top and under the bottom of the shadow.
  float arcBand = smoothstep(1.05, 1.1, lr) * (1.0 - smoothstep(1.14, 1.52, lr));
  float arcAng = pow(abs(sin(th)), 0.55);
  float arcSw = fbm(vec2(lr * 34.0, th * 2.5 - t * 0.45));
  float arc = arcBand * arcAng * (0.35 + 1.0 * arcSw) * (1.0 + 0.45 * (-cos(th))) * 1.1;
  arc *= mix(0.4, 1.0, step(0.0, p.y));

  // Photon ring: a razor-thin, hot circle right at the edge.
  float ring = exp(-sq((lr - 1.015) * 30.0)) * 1.3 + exp(-sq((lr - 1.03) * 7.0)) * 0.22;

  float halo = 0.12 * exp(-max(lr - 1.0, 0.0) * 1.6);
  float I = (arc + ring + halo) * shadow + emis;

  col += pal(min(I, 1.1)) * I * 1.25;
  col = 1.0 - exp(-col * 1.5);                            // filmic tone map

  // The frame line from the logo.
  float line = exp(-sq(p.y * 700.0)) * smoothstep(R * 5.5, R * 1.2, abs(p.x)) * 0.85;
  col += vec3(line) * mix(0.35, 1.0, step(0.0, -p.x + R * 4.0));

  // Fade the frame edges into the page so the canvas never shows a seam.
  vec2 e = gl_FragCoord.xy / uRes;
  float edge = smoothstep(0.0, 0.12, e.x) * smoothstep(0.0, 0.12, 1.0 - e.x) * smoothstep(0.0, 0.14, e.y) * smoothstep(0.0, 0.14, 1.0 - e.y);
  col *= edge;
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
    const dpr = Math.min(window.devicePixelRatio || 1, fine ? 1.5 : 1);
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
