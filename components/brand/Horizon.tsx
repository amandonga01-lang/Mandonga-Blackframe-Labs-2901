/** The black hole from the logo, as light: haze, lensed ring, spinning accretion disk, the frame line. Pure CSS. */
export default function Horizon({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`horizon [perspective:900px] ${className}`}>
      <span className="h-haze" />
      <span className="h-disk" />
      <span className="h-lens" />
      <span className="h-ring" />
      <span className="h-core" />
      <span className="h-disk front" />
      <span className="h-streak" />
    </div>
  );
}
