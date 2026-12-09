import Link from "next/link";
import Mark from "../brand/Mark";

/** Horizontal lockup from the brand board: mark + BLACKFRAME, with LABS tracked out beneath. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="BlackFrame Labs, home" className={`group inline-flex shrink-0 items-center gap-2.5 ${className}`}>
      <Mark className="h-[15px] w-auto sm:h-[17px] transition-transform duration-700 ease-studio group-hover:rotate-[-8deg]" />
      <span className="flex flex-col items-center leading-none">
        <span className="font-wordmark font-[900] text-[length:var(--fs-0)] sm:text-[length:var(--fs-0)] tracking-[-0.01em]">BLACKFRAME</span>
        <span className="mt-[3px] text-[7px] sm:text-[8px] font-sans font-semibold tracking-[0.7em] pl-[0.7em] text-text-2">LABS</span>
      </span>
    </Link>
  );
}
