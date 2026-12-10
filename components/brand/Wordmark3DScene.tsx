"use client";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, Environment, Lightformer, Text3D } from "@react-three/drei";
import { CanvasTexture, MathUtils, MeshPhysicalMaterial, SRGBColorSpace, type DirectionalLight, type Group, type PointLight } from "three";

const FONT = "/fonts/league-gothic.typeface.json";
const VIOLET = "#7B5CFF";
const MAX_TILT = MathUtils.degToRad(10);
// Width of "BLACKFRAME" at size 1 (League Gothic is ~3.6 em wide for the word); used to fit the viewport.
const WORD_WIDTH = 3.62;

type Input = { mx: number; my: number; scroll: number };

/** The R3F canvas for Wordmark3D. Loaded with next/dynamic (ssr: false) so three.js stays out of the main bundle. */
export default function Wordmark3DScene({ onReady }: { onReady?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<Input>({ mx: 0, my: 0, scroll: 0 });
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px 0px" });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className="absolute inset-0">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 10], fov: 22 }}
        style={{ pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <Scene input={input} active={inView && !reduce} box={box} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}

function Scene({
  input,
  active,
  box,
  onReady,
}: {
  input: React.RefObject<Input>;
  active: boolean;
  box: React.RefObject<HTMLDivElement | null>;
  onReady?: () => void;
}) {
  const tilt = useRef<Group>(null);
  // The violet rim (light from the black hole) comes up as the word rises: a black silhouette lit from behind.
  const rimDir = useRef<DirectionalLight>(null);
  const rimPoint = useRef<PointLight>(null);
  const materials = useMemo(
    () => [
      // Faces: dark glossy near-black metal.
      new MeshPhysicalMaterial({ color: "#121216", metalness: 0.6, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
      // Sides and bevels: a touch more metal so they mirror the violet light from below.
      new MeshPhysicalMaterial({ color: "#16131f", metalness: 0.85, roughness: 0.24, clearcoat: 0.4 }),
    ],
    [],
  );
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  const invalidate = useThree((s) => s.invalidate);
  const viewport = useThree((s) => s.viewport);
  // Fit the word to ~76% of the visible width at z = 0, leaving room for the tilt's perspective.
  const scale = (viewport.width * 0.76) / WORD_WIDTH;

  useLayoutEffect(() => {
    invalidate();
    onReady?.();
  }, [invalidate, onReady]);

  // Pointer + scroll drive the targets; each event asks for frames only while the footer is on screen.
  useEffect(() => {
    if (!active) return;
    const measureScroll = () => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      // 0 as the word's top enters the bottom of the screen, 1 once it has risen ~45% of the screen (always
      // reachable: the footer sits at the end of the page).
      const p = (window.innerHeight - r.top) / (window.innerHeight * 0.45);
      input.current.scroll = MathUtils.clamp(p, 0, 1);
      invalidate();
    };
    const onMove = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      input.current.mx = MathUtils.clamp(((e.clientX - (r.left + r.width / 2)) / (r.width / 2)), -1, 1);
      input.current.my = MathUtils.clamp(((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)), -1, 1);
      invalidate();
    };
    measureScroll();
    window.addEventListener("scroll", measureScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", measureScroll);
    return () => {
      window.removeEventListener("scroll", measureScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", measureScroll);
    };
  }, [active, box, input, invalidate]);

  useFrame((_, dt) => {
    const g = tilt.current;
    if (!g) return;
    const { mx, my, scroll } = active ? input.current : { mx: 0, my: 0, scroll: 1 };
    // Rises from a slight backward lean into upright as the footer scrolls in, then follows the pointer.
    const tx = (1 - scroll) * MathUtils.degToRad(-18) + my * MAX_TILT;
    const ty = mx * MAX_TILT + (1 - scroll) * MathUtils.degToRad(6);
    const k = Math.min(1, dt * 4);
    g.rotation.x = MathUtils.lerp(g.rotation.x, tx, k);
    g.rotation.y = MathUtils.lerp(g.rotation.y, ty, k);
    const rim = 0.15 + 0.85 * scroll * scroll;
    if (rimDir.current) rimDir.current.intensity = MathUtils.lerp(rimDir.current.intensity, 6 * rim, k);
    if (rimPoint.current) rimPoint.current.intensity = MathUtils.lerp(rimPoint.current.intensity, 70 * rim, k);
    const rimMoving = !!rimDir.current && Math.abs(rimDir.current.intensity - 6 * rim) > 0.01;
    if (Math.abs(g.rotation.x - tx) > 1e-4 || Math.abs(g.rotation.y - ty) > 1e-4 || rimMoving) invalidate();
  });

  return (
    <>
      {/* Soft white key from above-front, violet rim from behind and below: light from the black hole. */}
      <ambientLight intensity={0.25} />
      <pointLight position={[-5, 4, 6]} intensity={60} distance={30} decay={1.6} color="#ffffff" />
      <directionalLight position={[3, 5, 4]} intensity={0.6} color="#ffffff" />
      <directionalLight ref={rimDir} position={[0, -6, -4]} intensity={6} color={VIOLET} />
      <pointLight ref={rimPoint} position={[0, -2.6, 1.5]} intensity={70} distance={14} decay={1.6} color={VIOLET} />
      <Environment resolution={256} frames={1}>
        {/* Broad, dim studio card in front so the letter faces read as glossy black, not a void. */}
        <Lightformer form="rect" intensity={0.5} color="#ffffff" position={[0, 4, 9]} scale={[24, 7, 1]} />
        {/* Thin strips the bevels mirror: white above, violet below and at the sides. */}
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 7, 4]} scale={[20, 1.2, 1]} />
        <Lightformer form="rect" intensity={7} color={VIOLET} position={[0, -6, 3]} scale={[22, 2.5, 1]} />
        <Lightformer form="rect" intensity={4} color="#A896FF" position={[0, -5, -2]} scale={[20, 2, 1]} />
        <Lightformer form="rect" intensity={4} color={VIOLET} position={[10, -1, 4]} rotation-y={-Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={4} color={VIOLET} position={[-10, -1, 4]} rotation-y={Math.PI / 2} scale={[10, 6, 1]} />
      </Environment>
      <Glow />
      <group scale={scale}>
        <group ref={tilt}>
          <Center>
            {/* TextGeometry groups: 0 = front/back caps, 1 = extruded sides + bevels. */}
            <Text3D
              font={FONT}
              size={1}
              height={0.22}
              letterSpacing={0.02}
              curveSegments={10}
              bevelEnabled
              bevelThickness={0.03}
              bevelSize={0.02}
              bevelSegments={5}
              material={materials}
            >
              BLACKFRAME
            </Text3D>
          </Center>
        </group>
      </group>
    </>
  );
}

/** A soft violet bloom behind the lower half of the word, like the horizon glow of the hero's black hole. */
function Glow() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(256, 64, 0, 256, 64, 256);
    grad.addColorStop(0, "rgba(123,92,255,0.55)");
    grad.addColorStop(0.35, "rgba(106,75,255,0.22)");
    grad.addColorStop(1, "rgba(106,75,255,0)");
    g.setTransform(1, 0, 0, 0.25, 0, 48);
    g.fillStyle = grad;
    g.fillRect(0, -192, 512, 512);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const viewport = useThree((s) => s.viewport);
  return (
    <mesh position={[0, -viewport.height * 0.12, -1.2]}>
      <planeGeometry args={[viewport.width * 0.95, viewport.height * 0.9]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
