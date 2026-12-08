import Sparkle from "../brand/Sparkle";

/** Section label in the brand style: ✦ 02 — SELECTED WORK. (`rec` kept for compatibility: adds a live violet dot.) */
export default function TimecodeLabel({ index, children, rec = false, className = "" }: { index: number; children: React.ReactNode; rec?: boolean; className?: string }) {
  return (
    <p className={`t-mono text-text-3 flex items-center gap-2.5 ${className}`}>
      {rec ? <span aria-hidden="true" className="rec" /> : <Sparkle className="text-signal-text" />}
      {index > 0 && <span className="tabular-nums">{String(index).padStart(2, "0")}</span>}
      {index > 0 && <span aria-hidden="true" className="h-px w-6 bg-text-3/50" />}
      <span className="text-text-2">{children}</span>
    </p>
  );
}
