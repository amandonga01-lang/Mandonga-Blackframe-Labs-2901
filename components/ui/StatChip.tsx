/**
 * Paired stat chips (Soft Galaxy reference): a small label over a short value, side by side,
 * split by a slanted divider. Values are written in the display face, so keep them short.
 * The strip tilts toward the pointer (data-tilt) and never overflows a phone: it scrolls sideways if it must.
 */
export default function StatChips({ items, className = "" }: { items: { label: string; value: string }[]; className?: string }) {
  if (!items.length) return null;
  return (
    <div className={`max-w-full overflow-x-auto [scrollbar-width:none] ${className}`}>
      <dl data-tilt="6" className="relative inline-flex overflow-hidden rounded-md border border-white/10 bg-white/[0.06] backdrop-blur-sm">
        {items.map((it, i) => (
          <div key={it.label} className="relative shrink-0 px-3.5 py-3 sm:px-5">
            {i > 0 && <span aria-hidden="true" className="absolute left-0 top-[-10%] h-[120%] w-px rotate-[14deg] bg-white/25" />}
            <dt className="t-mono whitespace-nowrap text-text-3">{it.label}</dt>
            <dd className="mt-1 whitespace-nowrap font-display text-[length:var(--fs-2)] leading-none">{it.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
