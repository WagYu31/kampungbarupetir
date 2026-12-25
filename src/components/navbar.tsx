"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { cn } from "@/lib/utils";
import { EASE_CINEMATIC } from "@/components/ui/motion-primitives";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil & SOTK" },
  { href: "/potensi", label: "BUMDes" },
  { href: "/apbdes", label: "APBDes" },
  { href: "/berita", label: "Warta" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const reduced = Boolean(useReducedMotion());

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-5 lg:px-6 pt-3 pointer-events-none">
        <div
          className={cn(
            "pointer-events-auto mx-auto max-w-[1440px] rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] luxury-glass-light",
            scrolled
              ? "bg-[#f8f7f2]/92 backdrop-blur-2xl ring-1 ring-[#0a241e]/12 shadow-[0_22px_50px_-28px_rgba(10,36,30,0.34),inset_0_1px_0_rgba(255,255,255,0.9)]"
              : "bg-[#f8f7f2]/82 backdrop-blur-xl ring-1 ring-[#0a241e]/8 shadow-[0_10px_30px_-24px_rgba(10,36,30,0.2),inset_0_1px_0_rgba(255,255,255,0.75)]"
          )}
        >
          <nav
            aria-label="Navigasi utama Desa Kampung Baru"
            className="flex h-[64px] items-center justify-between px-4 sm:px-6"
          >
            {/* Sovereign Brand Seal */}
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4551a] rounded-xl"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white ring-1 ring-[#0a241e]/12 p-1 shadow-[0_4px_14px_-6px_rgba(10,36,30,0.22)]">
                <Image
                  src="/images/logo-serang.png"
                  alt="Lambang Kabupaten Serang"
                  width={26}
                  height={32}
                  className="h-7 w-auto object-contain"
                  priority
                />
              </div>
              <div className="leading-tight">
                <span className="font-display block text-[19px] font-bold tracking-[-0.015em] text-[#0a241e] whitespace-nowrap leading-none">
                  {VILLAGE_PROFILE.name}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#c4551a] whitespace-nowrap">
                  <span className="h-1 w-1 rounded-full bg-[#c4551a]" />
                  <span>{VILLAGE_PROFILE.tagline} · Est. 1980</span>
                </span>
              </div>
            </Link>

            {/* Editorial Navigation Links */}
            <ul className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "relative flex h-[44px] items-center px-4 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4551a]",
                        active ? "text-[#0a241e]" : "text-[#475a53] hover:text-[#0a241e]"
                      )}
                    >
                      <span className="relative z-10">{item.label}</span>
                      {active && (
                        <motion.span
                          layoutId="kpbaru-nav-active"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#0a241e]/[0.06] ring-1 ring-[#0a241e]/10"
                        />
                      )}
                      {active && (
                        <motion.span
                          layoutId="kpbaru-nav-dot"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="absolute bottom-1 left-1/2 -translate-x-1/2 h-[3px] w-4 rounded-full bg-[#c4551a]"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Button-in-Button Right Action */}
            <div className="flex items-center gap-2.5">
              <Link
                href="/layanan"
                className="group hidden sm:inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-[#0a241e] pl-5 pr-1.5 py-1.5 text-[12.5px] font-semibold text-white shadow-[0_12px_26px_-14px_rgba(10,36,30,0.65)] hover:bg-[#12362d] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4551a]"
              >
                <span>Layanan Surat</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c4551a] text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105">
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                className="lg:hidden relative flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-[#0a241e]/16 bg-white/90 text-[#0a241e] hover:ring-[#c4551a] transition-colors"
              >
                <span className="sr-only">Menu</span>
                <span
                  className={cn(
                    "absolute h-[1.5px] w-4 bg-[#0a241e] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    mobileOpen ? "rotate-45" : "-translate-y-1.5"
                  )}
                />
                <span
                  className={cn(
                    "absolute h-[1.5px] w-4 bg-[#0a241e] transition-opacity duration-200",
                    mobileOpen ? "opacity-0" : "opacity-100"
                  )}
                />
                <span
                  className={cn(
                    "absolute h-[1.5px] w-4 bg-[#0a241e] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    mobileOpen ? "-rotate-45" : "translate-y-1.5"
                  )}
                />
              </button>
            </div>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
            className="fixed inset-0 z-30 luxury-glass-light bg-[#f8f7f2]/96 backdrop-blur-3xl pt-28 px-6 pb-8 flex flex-col justify-between lg:hidden"
          >
            <nav aria-label="Navigasi seluler">
              <ul className="divide-y divide-[#0a241e]/10 border-y border-[#0a241e]/10">
                {[...NAV_LINKS, { href: "/layanan", label: "Ajukan 11 Surat Online" }].map(
                  (item, idx) => {
                    const active =
                      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        initial={reduced ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE_CINEMATIC }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "flex items-center justify-between py-4 font-display text-3xl font-semibold tracking-[-0.02em] transition-colors",
                            active ? "text-[#c4551a] italic" : "text-[#0a241e]"
                          )}
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight size={20} weight="light" aria-hidden="true" />
                        </Link>
                      </motion.li>
                    );
                  }
                )}
              </ul>
            </nav>

            <div className="space-y-1.5 text-xs text-[#475a53]">
              <p className="font-semibold text-[#0a241e]">{VILLAGE_PROFILE.fullName}</p>
              <p>{VILLAGE_PROFILE.address}</p>
              <p className="font-mono text-[#c4551a] font-semibold">
                WA: {VILLAGE_PROFILE.contact.whatsappDisplay} /{" "}
                {VILLAGE_PROFILE.contact.whatsappSecondaryDisplay}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
