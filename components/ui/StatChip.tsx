/**
 * Paired stat chips (Soft Galaxy reference): a small label over a short value, side by side,
 * split by a slanted divider. Values are written in the display face, so keep them short.
 */
export default function StatChips({ items, className = "" }: { items: { label: string; value: string }[]; className?: string }) {
  return (
    <dl className={`inline-flex max-w-full overflow-hidden rounded-md bg-white/[0.06] border border-white/10 ${className}`}>
      {items.map((it, i) => (
        <div key={it.label} className="relative px-4 md:px-5 py-3">
          {i > 0 && <span aria-hidden="true" className="absolute left-0 top-[-10%] h-[120%] w-px bg-white/25 rotate-[14deg]" />}
          <dt className="t-mono text-text-3">{it.label}</dt>
          <dd className="mt-1 font-display text-[length:var(--fs-2)] leading-none">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
