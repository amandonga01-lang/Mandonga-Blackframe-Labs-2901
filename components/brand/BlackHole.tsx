"use client";
import { useEffect, useRef, useState } from "react";
import Horizon from "./Horizon";

/**
 * The logo's black hole as a real 3D scene in three.js.
 *
 * Every pixel fires a light ray from the camera and integrates it through Schwarzschild gravity
 * (the photon-orbit equation a = -1.5·h²·x / r⁵, units where the event horizon is r = 1).
 * Where a ray crosses the disk plane it picks up light from the accretion disk; rays that fall
 * in are black; rays that escape sample a star field and nebula, so the background is lensed too.
 * That one rule produces everything you see: the far side of the disk bent over the top and
 * under the bottom, the photon rings, Doppler beaming (the approaching side burns brighter
 * and whiter), and the hole's shadow.
 *
 * Performance: rendered below native resolution (and the drawing buffer capped at ~1.2 megapixels),
 * capped at 30 fps, paused off-screen or when the tab is hidden, one still frame for reduced motion.
 * If frames stay slow, quality steps down once at a time (ray steps 300 -> 220 -> 160, then resolution
 * x0.8) without recompiling the shader, and never steps back up. three.js loads after first paint;
 * the CSS <Horizon /> is the instant first frame and the no-WebGL fallback.
 */
export const FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uTilt;
uniform float uPitch;  // camera height above the disk plane (radians)
uniform float uDist;   // camera distance (horizon radius = 1)
uniform float uSteps;  // ray-march budget, <= MAX_STEPS; lowered at runtime on slow devices
uniform vec2 uCenter;  // screen offset of the hole (uv units, height = 1)
uniform float uEdge;   // 1 = fade canvas edges into the page, 0 = full-bleed with a soft vignette
uniform float uFov;    // focal length (2.4 default; lower = wider)

#define MAX_STEPS 300
#define DISK_IN 2.6
#define DISK_OUT 12.0

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hash3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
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
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

// Temperature ramp in brand colours: deep violet -> #7B5CFF -> lavender -> white-hot.
vec3 ramp(float x){
  vec3 c = mix(vec3(0.10, 0.02, 0.38), vec3(0.42, 0.26, 1.0), smoothstep(0.0, 0.35, x));
  c = mix(c, vec3(0.72, 0.62, 1.0), smoothstep(0.35, 0.75, x));
  return mix(c, vec3(1.0, 0.98, 1.0), smoothstep(0.75, 1.15, x));
}

// The disk is a VOLUME, not a sheet: a flared slab of glowing gas whose thickness grows with radius
// (H = 0.035 + 0.022 r). Returns emitted light (rgb) and density (a) at point p for a ray moving along dir.
vec4 gas(vec3 p, vec3 dir){
  float r = length(p.xz);
  float H = 0.035 + 0.022 * r;
  float vert = exp(-(p.y * p.y) / (H * H));
  float profile = pow(DISK_IN / r, 1.3) * smoothstep(DISK_IN * 0.92, DISK_IN + 0.6, r) * smoothstep(DISK_OUT, DISK_OUT - 5.0, r);
  if (vert * profile < 0.004) return vec4(0.0);
  // Orbit: the whole disk turns, with a fixed swirl that winds the inner gas tighter. The swirl
  // does not grow over time; true Keplerian shear (angle = t / r^1.5) winds the noise into ever
  // finer spirals until it shimmers and breaks up after a minute or so.
  vec2 q = rot(uTime * 0.09 + 3.2 / pow(r, 1.5)) * p.xz;
  float billow = fbm(q * 0.7 + p.y * 2.0 + 3.0);
  // Fiery streaks: noise stretched along the orbit (few cells around, many across), warped by the
  // billows. Sampled twice with the angle seam in different places and blended, so there is no seam.
  float ang = atan(q.y, q.x);
  float rr = r * 2.6 + p.y * 3.0 + billow * 1.6;
  float s1 = fbm(vec2(ang * 2.0, rr));
  float s2 = fbm(vec2((ang < 0.0 ? ang + 6.2832 : ang) * 2.0 + 11.0, rr));
  float streak = smoothstep(0.42, 0.8, mix(s1, s2, abs(ang) / 3.1416));
  float dens = profile * vert * (0.3 + 0.9 * billow) * (0.06 + 2.2 * streak * streak);

  // Doppler beaming: gas orbits counter-clockwise at ~ sqrt(1 / 2(r-1)).
  vec3 u = normalize(vec3(-p.z, 0.0, p.x));
  float v = min(sqrt(0.5 / (r - 1.0)), 0.5);
  float gamma = 1.0 / sqrt(1.0 - v * v);
  float g = 1.0 / (gamma * (1.0 - v * dot(u, -dir)));
  float beam = clamp(g * g, 0.55, 2.8);

  // Hotter (whiter) toward the inner edge and on the approaching side; cooler violet in the outer flare.
  float temp = pow(DISK_IN / r, 1.2) * (0.85 + 0.5 * g) + streak * 0.3;
  vec3 c = ramp(temp) * dens * beam * 13.0;
  return vec4(c, dens);
}

vec3 sky(vec3 d){
  vec3 g = d * 190.0;
  vec3 cell = floor(g);
  float h = hash3(cell);
  float star = step(0.9975, h) * smoothstep(0.55, 0.0, length(fract(g) - 0.5)) * (0.3 + 0.7 * fract(h * 97.0));
  float neb = fbm(vec2(atan(d.z, d.x) * 1.6, d.y * 3.5) + 4.0);
  return vec3(star) * 0.8 + vec3(0.09, 0.04, 0.26) * smoothstep(0.5, 1.0, neb) * 0.7;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y - uCenter;
  uv = rot(uTilt) * uv;                                   // tilt of the disk on screen

  float yaw = 0.18 * sin(uTime * 0.025) + uMouse.x * 0.22;
  float pitch = uPitch + uMouse.y * 0.05;
  float dist = uDist;
  vec3 ro = dist * vec3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  vec3 fw = normalize(-ro);
  vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
  vec3 up = cross(fw, rt);
  vec3 vel = normalize(fw * uFov + rt * uv.x + up * uv.y);
  vec3 pos = ro;
  vec3 hv = cross(pos, vel);
  float h2 = dot(hv, hv);

  // Per-pixel start offset: turns step banding (wavy moire) into invisible fine grain.
  pos += vel * 0.25 * hash(gl_FragCoord.xy);

  vec4 acc = vec4(0.0);
  float minR = 1e3;
  bool captured = false;
  for (int i = 0; i < MAX_STEPS; i++) {
    if (float(i) >= uSteps) break;                       // constant loop bound, uniform early-out (GLSL ES 1.0)
    float r = length(pos);
    float rxz = length(pos.xz);
    float dt = clamp(0.06 * r, 0.025, 2.0);
    // Inside the gas slab, size the step by how fast the ray crosses the slab's thickness: steep rays
    // take fine steps, grazing rays take long ones along the (slowly varying) orbit. Fixed small steps
    // ran out of budget on grazing rays and left dark, broken patches in the far side of the disk.
    float H = 0.035 + 0.022 * rxz;
    bool inSlab = abs(pos.y) < 3.2 * H && rxz > DISK_IN * 0.85 && rxz < DISK_OUT + 1.0;
    if (inSlab) dt = min(dt, clamp(0.3 * H / max(abs(vel.y), 0.02), 0.012, 0.22));
    vel += -1.5 * h2 * pos / pow(r, 5.0) * dt;
    pos += vel * dt;
    if (inSlab) {
      vec4 gs = gas(pos, normalize(vel));
      float absorb = 1.0 - exp(-gs.a * dt * 9.0);         // optical depth: thick gas hides what's behind
      acc.rgb += (1.0 - acc.a) * gs.rgb * dt;
      acc.a += (1.0 - acc.a) * absorb;
    }
    r = length(pos);
    minR = min(minR, r);
    if (r < 1.0) { captured = true; break; }
    if (acc.a > 0.985) break;
    if (r > dist * 1.6 && dot(pos, vel) > 0.0) break;
  }

  // Anti-aliased shadow edge. A ray is captured when its impact parameter b is below 3*sqrt(3)/2; instead
  // of the hard captured / escaped switch (stair-stepped at low resolution) the escaped light fades in over
  // about one pixel's worth of b, so the circle's rim is smooth.
  float b = sqrt(h2);
  float px = dist / (uFov * uRes.y);
  float edge = smoothstep(2.598 - 2.0 * px, 2.598 + 2.5 * px, b);
  vec3 col = acc.rgb;
  col += (1.0 - acc.a) * sky(normalize(vel)) * edge * (captured ? 0.0 : 1.0);
  // Photon ring: rays that skim the photon sphere (r = 1.5) pile up light. Peaks right at the rim.
  float ring = captured ? 0.8 : exp(-pow(max(minR - 1.5, 0.0) * 6.0, 1.15));
  col += (1.0 - acc.a) * vec3(0.85, 0.80, 1.0) * ring * 2.6 * edge;
  // Soft bloom around the shadow.
  col += vec3(0.30, 0.20, 0.85) * 0.16 * exp(-max(minR - 1.0, 0.0) * 0.45) * edge * (captured ? 0.6 : 1.0);

  col = 1.0 - exp(-col * 1.55);                           // filmic tone map

  // Fade the canvas edges into the page.
  vec2 e = gl_FragCoord.xy / uRes;
  float fade = smoothstep(0.0, 0.14, e.x) * smoothstep(0.0, 0.14, 1.0 - e.x) * smoothstep(0.0, 0.16, e.y) * smoothstep(0.0, 0.16, 1.0 - e.y);
  float vig = 1.0 - 0.35 * dot(e - 0.5, e - 0.5) * 2.0;
  col *= mix(vig, fade, uEdge);
  vec3 ink = vec3(13.0 / 255.0);
  gl_FragColor = vec4(ink + col * (1.0 - ink), 1.0);
}`;

export const VERT = /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export type BlackHoleCamera = () => { pitch: number; dist: number };

/**
 * `camera` is read every frame, so a parent can tie the view to scroll (swing down to edge-on, or fall in).
 * Default: just above the disk (pitch 0.16) from distance 42.
 */
export default function BlackHole({ className = "", tilt = -0.13, camera }: { className?: string; tilt?: number; camera?: BlackHoleCamera }) {
  const cam = useRef<BlackHoleCamera | undefined>(camera);
  cam.current = camera;
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    import("three").then((THREE) => {
      if (disposed || !canvas.current || !wrap.current) return;
      const c = canvas.current;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: c,
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
          preserveDrawingBuffer: location.search.includes("capture"), // only for screenshots
        });
      } catch {
        return; // no WebGL: the CSS horizon stays
      }
      // Below native resolution: the image is soft light, so it scales up cleanly.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let ratio = fine ? Math.max(1, dpr * 0.75) : Math.max(0.8, dpr * 0.55); // lowered by the adaptive step below
      const MAX_PIXELS = 1.2e6;
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const uniforms = {
        uRes: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 18 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uTilt: { value: tilt },
        uPitch: { value: 0.16 },
        uDist: { value: 42 },
        uSteps: { value: fine ? 300 : 200 },
        uCenter: { value: new THREE.Vector2(0, 0) },
        uEdge: { value: 1 },
        uFov: { value: 2.4 },
      };
      const material = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms,
        depthTest: false,
        depthWrite: false,
      });
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      scene.add(quad);

      const size = () => {
        const r = c.getBoundingClientRect();
        // Cap the drawing buffer at ~1.2 MP: a big canvas pays per pixel, and most of a hero's edge is masked anyway.
        const cap = r.width * r.height > 0 ? Math.sqrt(MAX_PIXELS / (r.width * r.height)) : ratio;
        renderer.setPixelRatio(Math.max(0.5, Math.min(ratio, cap)));
        renderer.setSize(r.width, r.height, false);
        renderer.getDrawingBufferSize(uniforms.uRes.value);
      };
      size();

      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
      if (fine && !still) window.addEventListener("pointermove", onMove, { passive: true });

      const t0 = performance.now();
      let first = true;
      const draw = (now: number) => {
        uniforms.uMouse.value.x += (mx - uniforms.uMouse.value.x) * 0.05;
        uniforms.uMouse.value.y += (-my - uniforms.uMouse.value.y) * 0.05;
        uniforms.uTime.value = still ? 18 : 18 + (now - t0) / 1000;
        const c = cam.current?.();
        if (c) { uniforms.uPitch.value = c.pitch; uniforms.uDist.value = c.dist; }
        renderer.render(scene, camera);
        if (first) { first = false; setLive(true); }
      };

      // Adaptive quality: an EMA of rAF intervals. If it stays above ~24 ms (the page can't hold 40+ fps while we
      // draw) for 20 frames, drop one quality level. Steps only go down, so it never oscillates.
      const STEP_LEVELS = [300, 220, 160];
      let ema = 0, slow = 0, prevTick = 0, warm = 0;
      const degrade = () => {
        const next = STEP_LEVELS.find((s) => s < uniforms.uSteps.value);
        if (next) uniforms.uSteps.value = next;
        else if (ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); }
        else return false;
        return true;
      };
      let canDegrade = true;
      const watch = (now: number) => {
        const dt = now - prevTick;
        prevTick = now;
        if (!canDegrade || warm++ < 3) return; // the first ticks after (re)starting include compile / tab-switch gaps
        ema = ema ? ema + (dt - ema) * 0.15 : dt;
        slow = ema > 24 ? slow + 1 : 0;
        if (slow >= 20) { canDegrade = degrade(); slow = 0; ema = 0; warm = 0; }
      };

      let raf = 0, running = false, last = 0, visible = false;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        watch(now);
        if (now - last < 1000 / 30) return; // 30 fps is plenty for slow gas
        last = now;
        draw(now);
      };
      const start = () => { if (!running && !still && !document.hidden && visible) { running = true; warm = 0; ema = 0; slow = 0; raf = requestAnimationFrame(loop); } };
      const stop = () => { running = false; cancelAnimationFrame(raf); };
      const ro = new ResizeObserver(() => { size(); draw(performance.now()); }); // redraw now: resizing clears the canvas
      ro.observe(c);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
      io.observe(wrap.current);
      const onVis = () => (document.hidden ? stop() : start());
      document.addEventListener("visibilitychange", onVis);
      c.addEventListener("webglcontextlost", () => { stop(); setLive(false); });
      draw(performance.now());

      cleanup = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("pointermove", onMove);
        material.dispose();
        quad.geometry.dispose();
        renderer.dispose(); // frees GPU memory but keeps the context alive for a re-run on the same canvas
      };
    });

    return () => { disposed = true; cleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- tilt is fixed per placement
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className={className.includes("absolute") ? className : `relative ${className}`}>
      <Horizon className={`absolute left-1/2 top-1/2 w-[40%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ${live ? "opacity-0" : "opacity-100"}`} />
      <canvas ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${live ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
