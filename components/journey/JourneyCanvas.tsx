"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Horizon from "../brand/Horizon";
import Starfield from "../brand/Starfield";
import { FRAG as HOLE_FRAG, VERT as HOLE_VERT } from "../brand/BlackHole";
import * as S from "./shaders";
import { motionOff, subscribeMotion } from "@/lib/motionPref";
import { track } from "@/lib/analytics";

/**
 * One fixed canvas behind every page.
 *
 * Home ("journey"): the page scroll drives a camera. You start in front of the black hole (the hero's ray-marched
 * shader), fall in until the frame is pure black (the "black frame" cut, where the scenes swap unseen), come out
 * in a violet flash through hyperspace streaks, and fly through a galaxy: one docked view per section (showreel,
 * work, services, process, AI + human, FAQ, final CTA), then pull back for the footer wordmark.
 *
 * Other pages ("ambient"): the same galaxy, dim and slowly turning, at a low frame rate.
 *
 * The DOM marks where each part of the story lives with `data-chapter`; this reads their positions (never React
 * state, so scrolling re-renders nothing). Reduced motion or the footer switch: no flight, no streaks; each section
 * gets one still view with a cross-fade. Three.js loads after first paint; the CSS poster is the first frame and
 * the no-WebGL fallback.
 */
const KEYS = ["emerge", "reel", "work", "services", "process", "ai", "faq", "cta", "footer"] as const;
type Key = (typeof KEYS)[number];
const POS: [number, number, number][] = [
  [0, 150, 260], [0, 46, 82], [34, 10, 34], [44, 5, -12], [12, 4, -44], [-30, 7, -24], [-40, 18, 22], [-6, 9, 30], [0, 34, 150],
];
const LOOK: [number, number, number][] = [
  [0, 0, 0], [0, -4, 0], [8, 0, 4], [24, 3, -30], [-18, 0, -34], [-40, 4, -6], [-70, 4, -30], [0, 0, 0], [0, 6, 0],
];
const IDX = Object.fromEntries(KEYS.map((k, i) => [k, i])) as Record<Key, number>;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export default function JourneyCanvas() {
  const path = usePathname();
  const home = path === "/";
  const canvas = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const engine = useRef<{ setMode: (home: boolean, path: string) => void } | null>(null);
  const modeRef = useRef(home);
  modeRef.current = home;
  const pathRef = useRef(path);
  pathRef.current = path;

  useEffect(() => {
    engine.current?.setMode(home, path);
  }, [home, path]);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    // Device tier, decided once before anything heavy loads. "off" never downloads three.js at all.
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const mem = nav.deviceMemory ?? 8;
    const cores = nav.hardwareConcurrency || 8;
    const fineP = matchMedia("(pointer: fine)").matches;
    const tier: "off" | "low" | "mid" | "high" =
      nav.connection?.saveData || mem <= 1 ? "off" : mem <= 2 || cores <= 2 ? "low" : mem <= 4 || cores <= 4 || !fineP || innerWidth < 768 ? "mid" : "high";
    if (tier === "off") {
      // Poster only: the CSS black hole fades out as you leave the first screen.
      const fadePoster = () => { if (poster.current && modeRef.current) poster.current.style.opacity = String(Math.max(0, 1 - scrollY / innerHeight)); };
      fadePoster();
      addEventListener("scroll", fadePoster, { passive: true });
      return () => removeEventListener("scroll", fadePoster);
    }
    const T = {
      high: { stars: 180000, bg: 6000, steps: 300, scatter: 16, oct: 4, warp: 520, fps: 60, gRatio: 1.5, holeMP: 1.2e6, holeRatio: 1 },
      mid: { stars: 70000, bg: 3000, steps: 160, scatter: 8, oct: 3, warp: 260, fps: 45, gRatio: 1.25, holeMP: 0.9e6, holeRatio: 0.85 },
      low: { stars: 30000, bg: 1500, steps: 96, scatter: 4, oct: 2, warp: 140, fps: 30, gRatio: 1, holeMP: 0.5e6, holeRatio: 0.6 },
    }[tier];
    // Wait for the browser to be idle after first paint, so the page itself (text, buttons) loads first.
    const idle = (cb: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300));
    new Promise<void>((res) => idle(() => res())).then(() => import("three")).then((THREE) => {
      if (disposed || !canvas.current) return;
      const c = canvas.current;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: c,
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
          preserveDrawingBuffer: location.search.includes("capture"),
        });
      } catch {
        return; // no WebGL: the CSS poster stays
      }
      renderer.setClearColor(0x0d0d0d, 1);
      renderer.autoClear = true;

      const fine = matchMedia("(pointer: fine)").matches;
      const reduceQ = matchMedia("(prefers-reduced-motion: reduce)");
      const still = () => reduceQ.matches || motionOff();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      let quality = 1; // lowered by the adaptive step

      // ── Black hole pass (the hero shader, full-bleed) ─────────────────────────────────────────────────────────
      const holeScene = new THREE.Scene();
      const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const hu = {
        uRes: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 18 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uTilt: { value: -0.05 },
        uPitch: { value: 0.16 },
        uDist: { value: 30 },
        uSteps: { value: T.steps },
        uCenter: { value: new THREE.Vector2(0, -0.2) },
        uEdge: { value: 0 },
        uFov: { value: 2.4 },
      };
      const holeMat = new THREE.ShaderMaterial({ vertexShader: HOLE_VERT, fragmentShader: HOLE_FRAG, uniforms: hu, depthTest: false, depthWrite: false });
      const holeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), holeMat);
      holeScene.add(holeQuad);

      // ── Galaxy ──────────────────────────────────────────────────────────────────────────────────────────────
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
      scene.add(cam);
      const disposables: { dispose: () => void }[] = [holeMat, holeQuad.geometry];

      const rnd = Math.random;
      const gauss = () => { let u = 0; for (let i = 0; i < 4; i++) u += rnd(); return (u - 2) / 0.58; };

      const R = 46;
      const COUNT = T.stars;
      const BG = T.bg;
      const pos = new Float32Array((COUNT + BG) * 3);
      const col = new Float32Array((COUNT + BG) * 3);
      const scl = new Float32Array(COUNT + BG);
      const inner = new THREE.Color("#f4e9ff"), mid = new THREE.Color("#8b5cf6"), outer = new THREE.Color("#2a1a5e"), warmC = new THREE.Color("#ffc58a"), tmp = new THREE.Color();
      const BR = 4;
      for (let i = 0; i < COUNT; i++) {
        let x: number, y: number, z: number, r: number;
        if (i % 7 === 0) {
          // Bulge: a soft ball of old stars at the core.
          x = gauss() * 4.2; y = gauss() * 2.2; z = gauss() * 4.2; r = Math.hypot(x, z);
        } else {
          r = Math.pow(rnd(), 1.4) * R + 1.5;
          const branch = ((i % BR) / BR) * Math.PI * 2;
          const spin = r * 0.115;
          const spread = (0.6 + r * 0.16);
          const off = () => Math.pow(rnd(), 2.6) * (rnd() < 0.5 ? -1 : 1) * spread;
          x = Math.cos(branch + spin) * r + off();
          z = Math.sin(branch + spin) * r + off();
          y = Math.pow(rnd(), 3) * (rnd() < 0.5 ? -1 : 1) * (0.5 + 2.4 * Math.exp(-r / 7));
        }
        pos.set([x, y, z], i * 3);
        const t = clamp01(r / R);
        tmp.copy(inner).lerp(mid, smooth(0, 0.35, t)).lerp(outer, smooth(0.35, 1, t));
        if (rnd() < 0.03) tmp.copy(warmC);
        const k = (0.55 + rnd() * 0.45) * (0.62 * Math.pow(180000 / COUNT, 0.35));
        col.set([tmp.r * k, tmp.g * k, tmp.b * k], i * 3);
        scl[i] = 0.45 + Math.pow(rnd(), 5) * 2.4;
      }
      // Far background stars on a big shell, so every direction has a sky.
      for (let j = 0; j < BG; j++) {
        const i = COUNT + j;
        const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rr = 500 + rnd() * 300, s = Math.sqrt(1 - u * u);
        pos.set([Math.cos(th) * s * rr, u * rr, Math.sin(th) * s * rr], i * 3);
        const k = 0.5 + rnd() * 0.5;
        tmp.copy(inner).lerp(mid, rnd() * 0.5);
        col.set([tmp.r * k, tmp.g * k, tmp.b * k], i * 3);
        scl[i] = 6 + Math.pow(rnd(), 6) * 18;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      starGeo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
      starGeo.setAttribute("aScale", new THREE.BufferAttribute(scl, 1));
      const su = {
        uTime: { value: 0 }, uSize: { value: 0.8 }, uPR: { value: 1 }, uConverge: { value: 0 }, uSpin: { value: 0.9 }, uExposure: { value: 0 },
      };
      const starMat = new THREE.ShaderMaterial({
        vertexShader: S.STAR_VERT, fragmentShader: S.STAR_FRAG, uniforms: su,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const stars = new THREE.Points(starGeo, starMat);
      // The GPU keeps its own copy; drop the JS arrays after upload to save memory on small devices.
      const freeAfterUpload = (g: InstanceType<typeof THREE.BufferGeometry>) => {
        // three sorts transparent objects by bounding sphere, which needs the positions: compute it while we have them.
        g.computeBoundingSphere();
        g.computeBoundingBox();
        Object.values(g.attributes).forEach((a) => (a as InstanceType<typeof THREE.BufferAttribute>).onUpload(function (this: { array: unknown }) { this.array = null; }));
      };
      freeAfterUpload(starGeo);
      stars.frustumCulled = false;
      scene.add(stars);
      disposables.push(starGeo, starMat);

      // Nebulae: four named clouds along the services flight (one per service), the core glow, and scattered haze.
      type Neb = [number, number, number, number, [number, number, number]];
      const nebs: Neb[] = [
        [28, 4, -26, 13, [0.48, 0.36, 1.0]],
        [37, -2, -37, 15, [0.82, 0.3, 0.74]],
        [19, 8, -39, 12, [0.26, 0.46, 1.0]],
        [33, 7, -17, 11, [0.95, 0.58, 0.3]],
        [0, 0, 0, 30, [0.38, 0.3, 0.7]],
      ];
      const SCATTER = T.scatter;
      for (let i = 0; i < SCATTER; i++) {
        const a = rnd() * Math.PI * 2, r = 12 + rnd() * 38;
        const tint: [number, number, number] = rnd() < 0.6 ? [0.42, 0.3, 0.95] : [0.25, 0.38, 0.9];
        nebs.push([Math.cos(a) * r, (rnd() - 0.5) * 6, Math.sin(a) * r, 16 + rnd() * 22, tint]);
      }
      const nN = nebs.length;
      const nCenter = new Float32Array(nN * 4 * 3), nCorner = new Float32Array(nN * 4 * 2), nSize = new Float32Array(nN * 4), nColor = new Float32Array(nN * 4 * 3), nSeed = new Float32Array(nN * 4);
      const nIndex: number[] = [];
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      nebs.forEach(([x, y, z, size, tint], i) => {
        const sd = rnd();
        for (let v = 0; v < 4; v++) {
          const j = i * 4 + v;
          nCenter.set([x, y, z], j * 3);
          nCorner.set(corners[v], j * 2);
          nSize[j] = size;
          nColor.set([tint[0] * 0.17, tint[1] * 0.17, tint[2] * 0.17], j * 3);
          nSeed[j] = sd;
        }
        const b = i * 4;
        nIndex.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      const nebGeo = new THREE.BufferGeometry();
      nebGeo.setAttribute("position", new THREE.BufferAttribute(nCenter.slice(), 3)); // unused by the shader; keeps three happy
      nebGeo.setAttribute("aCenter", new THREE.BufferAttribute(nCenter, 3));
      nebGeo.setAttribute("aCorner", new THREE.BufferAttribute(nCorner, 2));
      nebGeo.setAttribute("aSize", new THREE.BufferAttribute(nSize, 1));
      nebGeo.setAttribute("aColor", new THREE.BufferAttribute(nColor, 3));
      nebGeo.setAttribute("aSeed", new THREE.BufferAttribute(nSeed, 1));
      nebGeo.setIndex(nIndex);
      const nu = { uTime: { value: 0 }, uExposure: { value: 0 }, uOctaves: { value: T.oct } };
      const nebMat = new THREE.ShaderMaterial({
        vertexShader: S.NEB_VERT, fragmentShader: S.NEB_FRAG, uniforms: nu,
        transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      });
      freeAfterUpload(nebGeo);
      const nebMesh = new THREE.Mesh(nebGeo, nebMat);
      nebMesh.frustumCulled = false;
      nebMesh.renderOrder = -1;
      scene.add(nebMesh);
      disposables.push(nebGeo, nebMat);

      // Beacons: 5 process steps, the AI + human binary pair, the core.
      const PROC: [number, number, number][] = [[-4, 1.5, -38], [-9, 0.5, -35.5], [-14, 1.8, -33.5], [-19, 0.6, -31.5], [-24, 1.5, -29]];
      const BIN: [number, number, number] = [-40, 4, -6];
      const bPos = new Float32Array(8 * 3), bIdx = new Float32Array(8), bCol = new Float32Array(8 * 3), bSize = new Float32Array(8);
      PROC.forEach((p, i) => { bPos.set(p, i * 3); bCol.set([0.75, 0.66, 1], i * 3); bSize[i] = 9; });
      bCol.set([0.8, 0.74, 1], 15); bSize[5] = 14;
      bCol.set([1, 0.72, 0.45], 18); bSize[6] = 12;
      bCol.set([0.95, 0.9, 1], 21); bSize[7] = 40;
      for (let i = 0; i < 8; i++) bIdx[i] = i;
      const beaconGeo = new THREE.BufferGeometry();
      const bPosAttr = new THREE.BufferAttribute(bPos, 3);
      beaconGeo.setAttribute("position", bPosAttr);
      beaconGeo.setAttribute("aIdx", new THREE.BufferAttribute(bIdx, 1));
      beaconGeo.setAttribute("aColor", new THREE.BufferAttribute(bCol, 3));
      beaconGeo.setAttribute("aSize", new THREE.BufferAttribute(bSize, 1));
      const bu = { uB: { value: new Array(8).fill(0) as number[] }, uPR: { value: 1 }, uTime: { value: 0 }, uExposure: { value: 0 } };
      const beaconMat = new THREE.ShaderMaterial({
        vertexShader: S.BEACON_VERT, fragmentShader: S.BEACON_FRAG, uniforms: bu,
        transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      });
      const beacons = new THREE.Points(beaconGeo, beaconMat);
      beacons.frustumCulled = false;
      beacons.renderOrder = 2;
      scene.add(beacons);
      disposables.push(beaconGeo, beaconMat);

      // Hyperspace streaks, attached to the camera.
      const WN = T.warp;
      const wSeed = new Float32Array(WN * 2 * 3), wEnd = new Float32Array(WN * 2);
      for (let i = 0; i < WN; i++) {
        const a = rnd() * Math.PI * 2, r = 3 + Math.pow(rnd(), 0.7) * 34, z = rnd();
        for (let e = 0; e < 2; e++) { wSeed.set([Math.cos(a) * r, Math.sin(a) * r, z], (i * 2 + e) * 3); wEnd[i * 2 + e] = e; }
      }
      const warpGeo = new THREE.BufferGeometry();
      warpGeo.setAttribute("position", new THREE.BufferAttribute(wSeed.slice(), 3));
      warpGeo.setAttribute("aSeed", new THREE.BufferAttribute(wSeed, 3));
      warpGeo.setAttribute("aEnd", new THREE.BufferAttribute(wEnd, 1));
      const wu = { uTravel: { value: 0 }, uLen: { value: 0 }, uAlpha: { value: 0 } };
      const warpMat = new THREE.ShaderMaterial({
        vertexShader: S.WARP_VERT, fragmentShader: S.WARP_FRAG, uniforms: wu,
        transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      });
      freeAfterUpload(warpGeo);
      const warp = new THREE.LineSegments(warpGeo, warpMat);
      warp.frustumCulled = false;
      warp.renderOrder = 3;
      cam.add(warp);
      disposables.push(warpGeo, warpMat);

      const posCurve = new THREE.CatmullRomCurve3(POS.map((p) => new THREE.Vector3(...p)), false, "centripetal");
      const lookCurve = new THREE.CatmullRomCurve3(LOOK.map((p) => new THREE.Vector3(...p)), false, "centripetal");
      const vPos = new THREE.Vector3(), vLook = new THREE.Vector3(), vRight = new THREE.Vector3(), vUp = new THREE.Vector3();

      // ── Layout: where each chapter sits in the document ──────────────────────────────────────────────────────
      type Box = { top: number; h: number };
      let boxes: Partial<Record<string, Box>> = {};
      let anchors: { i: number; y: number }[] = [];
      let vh = innerHeight;
      let maxY = 1;
      const measure = () => {
        vh = innerHeight;
        maxY = Math.max(1, document.documentElement.scrollHeight - vh);
        boxes = {};
        document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
          const r = el.getBoundingClientRect();
          boxes[el.dataset.chapter!] = { top: r.top + scrollY, h: r.height };
        });
        anchors = [];
        for (const k of KEYS) {
          const b = boxes[k];
          let y: number | undefined;
          if (k === "emerge") y = b?.top;
          else if (k === "footer") y = maxY;
          else if (b) y = b.top + Math.max(0, b.h - vh) * 0.5 - vh * 0.1;
          if (y === undefined) continue;
          const prev = anchors[anchors.length - 1];
          anchors.push({ i: IDX[k], y: prev ? Math.max(y, prev.y + 1) : y });
        }
      };

      const pathAt = (y: number) => {
        if (!anchors.length) return { s: IDX.reel, dock: 1 };
        if (y <= anchors[0].y) return { s: anchors[0].i, dock: 0 };
        for (let j = 0; j < anchors.length - 1; j++) {
          const a = anchors[j], b = anchors[j + 1];
          if (y < b.y) {
            const f = (y - a.y) / (b.y - a.y);
            const first = a.i === IDX.emerge;
            const e = first ? 1 - Math.pow(1 - f, 3) : smoother(f);
            return { s: a.i + e * (b.i - a.i), dock: first ? f * f : 1 - Math.sin(Math.PI * f) };
          }
        }
        return { s: anchors[anchors.length - 1].i, dock: 1 };
      };

      // ── Sizing ──────────────────────────────────────────────────────────────────────────────────────────────
      let phase = "hole" as "hole" | "black" | "galaxy";
      let phaseAtSize = phase;
      let lastSized = "";
      const size = (force = false) => {
        const w = innerWidth, h = innerHeight;
        const holeMode = phase === "hole";
        const base = holeMode ? (fine ? Math.max(1, dpr * 0.75) : Math.max(0.8, dpr * 0.55)) * T.holeRatio : Math.min(dpr, T.gRatio);
        const cap = Math.sqrt((holeMode ? T.holeMP : 2.4e6) / (w * h));
        const ratio = Math.max(0.5, Math.min(base * quality, cap));
        const keyS = `${w}x${h}@${ratio.toFixed(3)}`;
        if (!force && keyS === lastSized) return;
        // On touch screens, ignore height-only changes (the address bar), which would otherwise thrash the canvas.
        if (!fine && lastSized && !force && lastSized.startsWith(`${w}x`) && phase === phaseAtSize) return;
        lastSized = keyS;
        phaseAtSize = phase;
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
        renderer.getDrawingBufferSize(hu.uRes.value);
        cam.aspect = w / h;
        cam.fov = w / h < 0.8 ? 72 : 55;
        cam.updateProjectionMatrix();
        su.uPR.value = ratio;
        bu.uPR.value = ratio;
      };

      // ── State ───────────────────────────────────────────────────────────────────────────────────────────────
      let isHome = modeRef.current;
      // Inner pages: each route gets its own view of the galaxy (angle, height, which side the core sits on).
      let route = { a: 0, h: 0.5, side: 1 };
      const setRoute = (p: string) => {
        let hsh = 2166136261;
        for (let i = 0; i < p.length; i++) hsh = Math.imul(hsh ^ p.charCodeAt(i), 16777619);
        const u = (n: number) => ((hsh >>> n) & 1023) / 1023;
        route = { a: u(0) * Math.PI * 2, h: u(10), side: u(20) < 0.5 ? -1 : 1 };
      };
      setRoute(pathRef.current);
      let mx = 0, my = 0, smx = 0, smy = 0;
      const onMove = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; lastMoveAt = performance.now(); };
      if (fine) addEventListener("pointermove", onMove, { passive: true });

      let lastMoveAt = performance.now();
      let sDamped = -1, prevY = scrollY, vel = 0, travel = 0, clock = 0, burstAt = -99, lastNow = performance.now();
      const seen = new Set<string>();
      const depthSeen = new Set<number>();
      let stillPose = "";
      let live = false;
      let prevPhaseY = scrollY;
      // Once the canvas draws, the CSS poster goes away for good, so it can never peek through a blank frame.
      const hidePoster = () => setTimeout(() => { if (poster.current) poster.current.style.display = "none"; }, 450);
      const show = () => { if (!live) { live = true; c.style.opacity = "1"; hidePoster(); } };

      const holeCam = (y: number, isStill: boolean) => {
        const blackTop = boxes.black?.top ?? vh * 2;
        const f = isStill ? 0 : clamp01((y - vh * 0.04) / Math.max(1, blackTop - vh * 0.04));
        const e = Math.pow(f, 2);
        const aspect = innerWidth / innerHeight;
        const tall = aspect < 0.8;
        // Portrait screens are narrow in the shader's units (height = 1), so the camera starts further back.
        const d0 = 40 * Math.min(2, Math.max(1, 0.9 / aspect));
        hu.uDist.value = d0 * Math.pow(0.85 / d0, e);
        hu.uCenter.value.set(0, (tall ? -0.22 : -0.3) * (1 - smooth(0, 0.6, f)));
        hu.uFov.value = 2.4 - 0.9 * smooth(0.25, 1, f);
        hu.uPitch.value = 0.16 + 0.34 * smooth(0.15, 0.8, f);
        hu.uTilt.value = -0.05 - 0.25 * smooth(0.4, 1, f);
      };

      const galaxyFrame = (y: number, dt: number, isStill: boolean) => {
        const emergeTop = boxes.emerge?.top ?? 0;
        const emergeH = Math.max(1, boxes.emerge?.h ?? vh);
        const e = isHome ? clamp01((y - emergeTop) / emergeH) : 1;
        let s: number, dock: number;
        if (isHome) {
          const p = pathAt(y);
          s = p.s;
          dock = p.dock;
          if (isStill) { s = Math.round(Math.max(s, IDX.reel)); dock = 1; }
          sDamped = sDamped < 0 || isStill || Math.abs(s - sDamped) > 2.5 ? s : sDamped + (s - sDamped) * (1 - Math.exp(-dt * 5));
        } else {
          sDamped = -1;
          s = 0; dock = 1;
        }

        if (isHome) {
          const u = sDamped / (KEYS.length - 1);
          posCurve.getPoint(u, vPos);
          lookCurve.getPoint(u, vLook);
        } else {
          // Scrolling the page glides the camera in and around the galaxy; it also turns slowly on its own.
          const sf = clamp01(y / maxY);
          const a = route.a + (isStill ? 0 : clock * 0.008) + sf * 0.9;
          const rad = 66 - 20 * sf;
          vPos.set(Math.sin(a) * rad, 12 + 18 * route.h - 6 * sf, Math.cos(a) * rad);
          // Keep the bright core off to one side so the page's text sits over calmer sky.
          vRight.set(-vPos.z, 0, vPos.x).normalize();
          vLook.set(0, -3, 0).addScaledVector(vRight, route.side * 30);
        }
        cam.position.copy(vPos);
        cam.lookAt(vLook);
        if (fine && !isStill) {
          smx += (mx - smx) * Math.min(1, dt * 3);
          smy += (my - smy) * Math.min(1, dt * 3);
          vRight.setFromMatrixColumn(cam.matrix, 0);
          vUp.setFromMatrixColumn(cam.matrix, 1);
          cam.position.addScaledVector(vRight, smx * 2.4).addScaledVector(vUp, -smy * 1.4);
          cam.lookAt(vLook);
        }

        // Exposure: fades in on emergence, dims at docks so text over it stays readable.
        const near = (k: Key) => clamp01(1 - Math.abs(sDamped - IDX[k]));
        const conv = isHome ? near("cta") : 0;
        let exposure = isHome ? smooth(0.05, 0.7, e) * (1 - 0.55 * dock) : 0.55;
        if (isHome) exposure *= 1 + 0.25 * near("footer");
        su.uExposure.value = exposure;
        su.uConverge.value = conv;
        su.uTime.value = isStill ? 40 : clock;
        nu.uExposure.value = exposure * (isHome ? 1 : 2.2);
        nu.uTime.value = isStill ? 40 : clock;
        bu.uExposure.value = exposure;
        bu.uTime.value = isStill ? 0 : clock;

        // Beacons.
        const proc = boxes.process;
        const lit = proc ? clamp01((y - proc.top + vh * 0.3) / Math.max(1, proc.h - vh * 0.4)) * 5.2 : 0;
        const pn = isHome ? 0.25 + 0.75 * clamp01(1.4 - Math.abs(sDamped - IDX.process)) : 0;
        for (let i = 0; i < 5; i++) bu.uB.value[i] = isHome ? clamp01(lit - i) * pn : 0;
        const ai = isHome ? 0.35 + 0.65 * near("ai") : 0.3;
        bu.uB.value[5] = ai;
        bu.uB.value[6] = ai;
        bu.uB.value[7] = isHome ? 0.25 + 0.75 * conv : 0.3;
        const ba = (isStill ? 0.5 : clock * 0.55);
        bPos.set([BIN[0] + Math.cos(ba) * 2.4, BIN[1] + Math.sin(ba) * 0.5, BIN[2] + Math.sin(ba) * 2.4], 15);
        bPos.set([BIN[0] - Math.cos(ba) * 2.4, BIN[1] - Math.sin(ba) * 0.5, BIN[2] - Math.sin(ba) * 2.4], 18);
        bPosAttr.needsUpdate = true;

        // Hyperspace: fast right after the flash, then only when you scroll fast.
        const since = clock - burstAt;
        const burst = isHome && !isStill && since >= 0 && since < 2.2 ? Math.exp(-since * 1.8) * smooth(0, 0.15, since) : 0;
        const speed = burst * 260;
        travel += speed * dt;
        wu.uTravel.value = travel;
        wu.uLen.value = Math.min(speed * 0.12, 40);
        wu.uAlpha.value = burst * 0.45;

        // The flash as you come out of the black.
        const fl = !isHome || isStill || e <= 0 ? 0 : smooth(0, 0.12, e) * (1 - smooth(0.12, 0.6, e));
        if (flash.current) flash.current.style.opacity = (fl * 0.4).toFixed(3);

        // Analytics: which docks people reach.
        if (isHome && dock > 0.85) {
          const k = KEYS[Math.round(sDamped)];
          if (k && !seen.has(k)) { seen.add(k); track("chapter_view", { chapter: k }); }
        }
        return speed;
      };

      // ── Adaptive quality ────────────────────────────────────────────────────────────────────────────────────
      const STEP_LEVELS = [300, 220, 160];
      let ema = 0, slow = 0, prevTick = 0, warm = 0, canDegrade = true;
      const degrade = () => {
        if (phase === "hole") {
          const next = STEP_LEVELS.find((s) => s < hu.uSteps.value);
          if (next) { hu.uSteps.value = next; return true; }
        }
        if (quality > 0.5) { quality = Math.max(0.5, quality * 0.8); size(true); return true; }
        return false;
      };
      const watch = (now: number) => {
        const dt = now - prevTick;
        prevTick = now;
        if (!canDegrade || warm++ < 5) return;
        ema = ema ? ema + (dt - ema) * 0.15 : dt;
        slow = ema > 24 ? slow + 1 : 0;
        if (slow >= 20) { canDegrade = degrade(); slow = 0; ema = 0; warm = 0; }
      };

      // ── Loop ────────────────────────────────────────────────────────────────────────────────────────────────
      let raf = 0, running = false, last = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const isStill = still();
        const dtAll = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;
        const y = scrollY;
        if (dtAll > 0) vel += ((y - prevY) / dtAll - vel) * 0.2;
        if (y !== prevY) lastMoveAt = now;
        prevY = y;

        // Scroll depth (home only).
        if (isHome) {
          const d = Math.floor((y / maxY) * 4) * 25;
          if (d > 0 && !depthSeen.has(d)) { depthSeen.add(d); track("scroll_depth", { depth: d }); }
        }

        const blackTop = boxes.black?.top ?? Infinity;
        const emergeTop = boxes.emerge?.top ?? Infinity;
        const nextPhase = !isHome ? "galaxy" : y < blackTop - vh * 0.02 ? "hole" : y < emergeTop ? "black" : "galaxy";
        let forceDraw = false;
        if (nextPhase !== phase) {
          if (phase === "black" && nextPhase === "galaxy" && y > prevPhaseY) burstAt = clock;
          phase = nextPhase;
          size(true);
          warm = 0; ema = 0; slow = 0;
          forceDraw = true;
        }
        prevPhaseY = y;

        if (isStill) {
          // One still view per section; re-render (with a cross-fade) only when the view changes.
          const pose = phase === "galaxy" ? `${isHome}:${pathRef.current}:${isHome ? Math.round(Math.max(pathAt(y).s, IDX.reel)) : 0}` : phase;
          if (pose !== stillPose) {
            const first = !stillPose;
            stillPose = pose;
            const draw = () => {
              if (phase === "hole") { holeCam(y, true); hu.uTime.value = 18; renderer.render(holeScene, ortho); }
              else if (phase === "black") renderer.clear();
              else { galaxyFrame(scrollY, 0.016, true); renderer.render(scene, cam); }
              c.style.opacity = "1";
              if (!live) hidePoster();
              live = true;
            };
            if (first) draw();
            else { c.style.opacity = "0"; setTimeout(draw, 380); }
          }
          return;
        }
        stillPose = "";

        watch(now);
        const idleNow = now - lastMoveAt > 1500;
        const cap = idleNow ? 20 : phase === "hole" ? 30 : isHome ? T.fps : 24;
        if (!forceDraw && now - last < 1000 / cap - 2) return;
        const dt = Math.min(0.1, (now - (last || now)) / 1000) || 0.016;
        last = now;
        clock += dt;

        if (phase === "hole") {
          smx += (mx - smx) * 0.08;
          smy += (my - smy) * 0.08;
          hu.uMouse.value.set(smx, -smy);
          hu.uTime.value = 18 + clock;
          holeCam(y, false);
          if (flash.current) flash.current.style.opacity = "0";
          renderer.render(holeScene, ortho);
        } else if (phase === "black") {
          renderer.clear();
          if (flash.current) flash.current.style.opacity = "0";
        } else {
          galaxyFrame(y, dt, false);
          renderer.render(scene, cam);
        }
        show();
      };
      const start = () => { if (!running && !document.hidden) { running = true; warm = 0; lastNow = performance.now(); raf = requestAnimationFrame(frame); } };
      const stop = () => { running = false; cancelAnimationFrame(raf); };

      measure();
      size(true);
      const onResize = () => { measure(); size(); };
      addEventListener("resize", onResize);
      const ro = new ResizeObserver(() => measure());
      ro.observe(document.body);
      document.fonts?.ready.then(() => !disposed && measure());
      const onVis = () => (document.hidden ? stop() : start());
      document.addEventListener("visibilitychange", onVis);
      const onLost = (ev: Event) => { ev.preventDefault(); stop(); c.style.opacity = "0"; };
      c.addEventListener("webglcontextlost", onLost);
      const unsubMotion = subscribeMotion(() => { stillPose = ""; });
      reduceQ.addEventListener("change", () => { stillPose = ""; });

      engine.current = {
        setMode: (h: boolean, p: string) => {
          isHome = h;
          setRoute(p);
          sDamped = -1;
          stillPose = "";
          // The new page renders after the route change; measure once it is in the DOM.
          requestAnimationFrame(() => requestAnimationFrame(measure));
        },
      };
      start();

      cleanup = () => {
        stop();
        ro.disconnect();
        removeEventListener("resize", onResize);
        removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVis);
        c.removeEventListener("webglcontextlost", onLost);
        unsubMotion();
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        engine.current = null;
      };
    });
    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-[2]">
        {/* Poster: the first frame before WebGL, and the fallback without it. */}
        <div ref={poster}>
          {home ? (
            <>
              <Starfield count={160} seed={7} size={0.9} opacity={0.5} className="absolute inset-0 h-full w-full" />
              <Horizon className="absolute left-1/2 top-[78%] w-[min(60vw,640px)] -translate-x-1/2 -translate-y-1/2" />
            </>
          ) : (
            // Cosmic background in pure CSS: the first frame on inner pages, and all of it on devices without 3D.
            <>
              <div className="absolute inset-0 bg-[radial-gradient(60%_45%_at_78%_22%,rgb(123_92_255/0.22),transparent_70%),radial-gradient(50%_40%_at_15%_80%,rgb(60_90_220/0.14),transparent_70%),radial-gradient(30%_25%_at_60%_60%,rgb(190_80_200/0.08),transparent_70%)]" />
              <Starfield count={220} seed={11} size={0.8} opacity={0.5} className="absolute inset-0 h-full w-full" />
              <Starfield count={40} seed={29} size={1.6} opacity={0.75} className="absolute inset-0 h-full w-full" />
            </>
          )}
        </div>
        <canvas ref={canvas} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[400ms]" />
      </div>
      <div
        ref={flash}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 opacity-0 bg-[radial-gradient(120%_90%_at_50%_50%,rgb(123_92_255/0.55),rgb(60_34_160/0.3)_45%,rgb(13_13_13/0)_85%)]"
      />
    </>
  );
}
