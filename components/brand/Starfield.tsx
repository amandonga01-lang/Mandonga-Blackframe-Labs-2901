/**
 * A static star layer (SVG, so it scales with no canvas cost). Deterministic: the same seed gives the same sky on
 * the server and the client. Stack two with different sizes and move them at different speeds for depth.
 */
export default function Starfield({ count, seed, size = 1, opacity = 0.6, className = "" }: { count: number; seed: number; size?: number; opacity?: number; className?: string }) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const stars = Array.from({ length: count }, () => ({ x: rnd() * 1600, y: rnd() * 1600, r: size * (0.5 + rnd()), o: opacity * (0.35 + 0.65 * rnd()) }));
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 1600" preserveAspectRatio="xMidYMid slice" className={className}>
      {stars.map((st, i) => <circle key={i} cx={st.x.toFixed(1)} cy={st.y.toFixed(1)} r={st.r.toFixed(2)} fill="#fff" opacity={st.o.toFixed(2)} />)}
    </svg>
  );
}
