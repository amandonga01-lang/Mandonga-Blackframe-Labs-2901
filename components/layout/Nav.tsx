"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import Button from "../ui/Button";
import RecDot from "../ui/RecDot";
import { NAV } from "./nav-links";
import { bookingUrl, site, cta } from "@/content/site";
import { EASE } from "@/lib/motion";

/** Brand bar with the links in a glass pill (Reflect reference): hides on scroll down, returns on scroll up, picks up a glass backing once the page moves. */
export default function Nav() {
  const path = usePathname();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 120 && y > last + 4 ? true : y < last - 4 ? false : (h) => h);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [path]);

  // Lets sticky bars below the nav (the /work filter bar) follow it as it hides and shows.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = hidden && !open ? 0 : headerRef.current?.offsetHeight ?? 64;
    document.documentElement.style.setProperty("--nav-offset", `${h}px`);
  }, [hidden, open]);

  return (
    <>
      <motion.header
        ref={headerRef}
        initial={false}
        animate={{ y: hidden && !open ? -110 : 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-700 border-b ${scrolled ? "bg-ink/90 border-line" : "bg-transparent border-transparent"}`}
      >
        <nav
          aria-label="Main"
          className="wrap flex h-16 md:h-[72px] items-center gap-2 sm:gap-4"
        >
          <Logo />
          {site.availability && (
            <span className="hidden xl:inline-flex items-center gap-2 t-mono text-text-2 ml-2">
              <RecDot /> {site.availability}
            </span>
          )}
          <ul className="ml-auto mr-4 hidden lg:flex items-center gap-0.5 rounded-full border border-white/10 bg-ink/60 p-1">
            {[{ href: "/", label: "Home" }, ...NAV].map((l) => {
              const active = l.href === "/" ? path === "/" : path === l.href || path.startsWith(l.href + "/");
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative block rounded-full px-4 py-2 t-mono transition-colors duration-500 ${active ? "bg-white/10 text-text" : "text-text-2 hover:text-text"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="ml-auto lg:ml-0 flex items-center gap-2">
            <Button href={bookingUrl()} event="book_call_click" variant="outline" className="max-sm:h-10 max-sm:px-3.5 max-sm:gap-2 max-sm:text-[length:var(--fs--1)]">
              <span className="sm:hidden">{cta.short}</span>
              <span className="max-sm:hidden">{cta.label}</span>
            </Button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="lg:hidden h-10 sm:h-11 w-10 sm:w-11 rounded-full border border-white/25 grid place-items-center"
              aria-label="Open menu"
            >
              <span aria-hidden="true" className="flex flex-col gap-[5px]"><span className="block h-px w-4 bg-text" /><span className="block h-px w-4 bg-text" /></span>
            </button>
          </div>
        </nav>
      </motion.header>
      <AnimatePresence>{open && <MobileMenu onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}
