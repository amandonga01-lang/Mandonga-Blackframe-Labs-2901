"use client";
import { setMotionOff, useMotionOff } from "@/lib/motionPref";

/** Footer switch to calm the site's big motion (the space journey), on top of the system's reduced-motion setting. */
export default function MotionToggle() {
  const off = useMotionOff();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={off}
      onClick={() => setMotionOff(!off)}
      className="inline-flex items-center gap-2 hover:text-text"
    >
      <span className={`relative inline-block h-4 w-7 rounded-full border transition-colors ${off ? "border-signal-text bg-signal-fill/40" : "border-white/30"}`}>
        <span className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-text transition-[left] ${off ? "left-[14px]" : "left-[2px]"}`} />
      </span>
      Reduce motion
    </button>
  );
}
