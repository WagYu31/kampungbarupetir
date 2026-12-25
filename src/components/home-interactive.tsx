"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CaretDown,
  ChartPieSlice,
  CheckCircle,
  ClockCounterClockwise,
  Eye,
  Newspaper,
  UsersThree,
  WhatsappLogo,
} from "@phosphor-icons/react";
import {
  EASE_CINEMATIC,
  MagneticButton,
  MaskTextReveal,
  ParallaxImage,
  ScrollRevealBlock,
} from "@/components/ui/motion-primitives";
import { POTENSI_DATA, SURAT_TYPES, VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { computeApbdesBalance, useKpBaruCms } from "@/lib/kpbaru-store";
import { cn, formatRupiah, toWhatsAppUrl } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* 1. Sovereign Pine-Jade Heritage & Interactive 1980 Estafet Timeline        */
/* -------------------------------------------------------------------------- */
export function LeadershipTimelineBand() {
  const { profile } = useKpBaruCms();
  const [eraIndex, setEraIndex] = useState(VILLAGE_PROFILE.history.leadersTimeline.length - 1);
  const reduced = Boolean(useReducedMotion());
  const timeline = VILLAGE_PROFILE.history.leadersTimeline;
  const activeEra = timeline[eraIndex] || timeline[timeline.length - 1];

  return (
    <section className="relative bg-pine-sovereign text-white py-24 md:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left: Sculptural Editorial Quotation & Vision */}
        <ScrollRevealBlock className="lg:col-span-6 space-y-7">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-[#f5dfb3]">
            <ClockCounterClockwise size={15} weight="bold" className="text-[#dd6f2c]" />
            <span>
              Pemekaran {VILLAGE_PROFILE.history.splitYear} · {VILLAGE_PROFILE.leader.totalYears}
            </span>
          </div>

          <blockquote className="font-display text-3xl sm:text-[2.45rem] font-medium italic tracking-[-0.015em] leading-[1.18] text-white">
            &ldquo;{VILLAGE_PROFILE.leader.quote}&rdquo;
          </blockquote>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#d7e2dd] max-w-[58ch]">
            <strong className="font-semibold text-[#f5dfb3]">Visi Desa:</strong> {profile.vision}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-5 pt-6 border-t border-white/14">
            <div>
              <p className="font-display text-2xl font-semibold tracking-tight text-white">
                Bapak {VILLAGE_PROFILE.leader.name}
              </p>
              <p className="text-xs text-[#b7c7c0] mt-0.5">
                {VILLAGE_PROFILE.leader.title} · Periode {VILLAGE_PROFILE.leader.period}
              </p>
            </div>
            <MagneticButton
              href="/profil"
              variant="primary"
              icon={<UsersThree size={16} weight="bold" />}
            >
              Profil &amp; 9 SOTK
            </MagneticButton>
          </div>
        </ScrollRevealBlock>

        {/* Right: Double-Bezel Museum 5-Era Estafet Stepper */}
        <ScrollRevealBlock delay={0.1} className="lg:col-span-6">
          <div className="p-1.5 rounded-[2rem] bg-white/[0.06] ring-1 ring-white/14 shadow-[0_32px_80px_-34px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)]">
            <div className="rounded-[calc(2rem-0.375rem)] bg-[#071b16]/92 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f5dfb3]">
                  Estafet 5 Kepala Desa (1980 - Kini)
                </p>
                <span className="rounded-full bg-white/[0.08] px-3 py-1 font-mono text-[11px] font-semibold text-white">
                  0{activeEra.order} / 0{timeline.length}
                </span>
              </div>

              {/* Chronological Selector Rail with Animated Spring Pill */}
              <div className="grid grid-cols-5 gap-1.5">
                {timeline.map((item, idx) => {
                  const active = idx === eraIndex;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setEraIndex(idx)}
                      className={cn(
                        "relative rounded-xl py-2.5 px-2 text-center transition-colors duration-300",
                        active ? "text-white" : "text-[#b7c7c0] hover:text-white"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="kpbaru-era-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-[#c4551a] shadow-[0_10px_24px_-10px_rgba(196,85,26,0.85),inset_0_1px_0_rgba(255,255,255,0.22)]"
                        />
                      )}
                      {!active && (
                        <span className="absolute inset-0 rounded-xl bg-white/[0.04] ring-1 ring-white/10" />
                      )}
                      <span className="relative z-10 block font-mono text-[10px] opacity-80">
                        Ke-{item.order}
                      </span>
                      <span className="relative z-10 block truncate text-xs font-semibold mt-0.5">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Era Narrative Plate */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeEra.name}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
                  className="rounded-2xl bg-white/[0.045] ring-1 ring-white/12 p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-2xl font-semibold text-white">
                      Kepala Desa Ke-{activeEra.order}: Bapak {activeEra.name}
                    </h3>
                    <span className="rounded-full bg-[#d4b06a]/18 ring-1 ring-[#d4b06a]/40 px-3 py-1 font-mono text-[11px] font-semibold text-[#f5dfb3]">
                      {activeEra.tenure}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#d7e2dd]">{activeEra.note}</p>
                </motion.div>
              </AnimatePresence>

              <p className="text-xs text-[#9cb0a8] leading-relaxed">
                Berawal dari pemekaran <strong className="text-white">{VILLAGE_PROFILE.history.originVillage}</strong>{" "}
                pada tahun <strong className="text-white">{VILLAGE_PROFILE.history.splitYear}</strong>, Desa
                Kampung Baru kini menaungi 3.112 jiwa di 13 RT dan 4 RW.
              </p>
            </div>
          </div>
        </ScrollRevealBlock>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Interactive Architectural Mission Gallery (No Eyebrow — Clean Rhythm)   */
/* -------------------------------------------------------------------------- */
const MISSION_PHOTOS = [
  {
    src: "/images/balai-kpbaru.jpg",
    alt: "Kantor Balai Desa Kampung Baru modern dan terbuka",
    tag: "Layanan Digital & Akuntabel",
  },
  {
    src: "/images/bumdes-bebek.jpg",
    alt: "Peternakan bebek penetasan meri BUMDes Abhipraya Sakti",
    tag: "BUMDes Abhipraya Sakti",
  },
  {
    src: "/images/infrastruktur-kpbaru.jpg",
    alt: "Jalan desa, saluran irigasi, dan ruang publik bersih Kampung Baru",
    tag: "Jalan, Irigasi & Kelola Sampah",
  },
];

export function MissionEditorialIndex() {
  const [activeIdx, setActiveIdx] = useState(0);
  const reduced = Boolean(useReducedMotion());
  const photo = MISSION_PHOTOS[activeIdx] || MISSION_PHOTOS[0];

  return (
    <section className="py-24 md:py-36 bg-porcelain-glow border-b border-[#0a241e]/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-3">
          <MaskTextReveal
            as="h2"
            lines={["Tiga Pilar Misi", "Pembangunan Desa."]}
            italicLineIndex={1}
            italicClassName="text-[#c4551a]"
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.025em] leading-[1.06] text-[#0a241e]"
          />
          <p className="max-w-[54ch] text-base leading-relaxed text-[#475a53]">
            Arah kerja Pemerintah Desa Kampung Baru dalam tata kelola digital, ekonomi kerakyatan,
            dan kenyamanan lingkungan warga.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Interactive Architectural Index Rows */}
          <div className="lg:col-span-6 divide-y divide-[#0a241e]/12 border-y border-[#0a241e]/12">
            {VILLAGE_PROFILE.missions.map((mission, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={mission.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "relative w-full text-left py-7 pl-6 pr-4 transition-colors duration-300 flex items-start gap-5",
                    active ? "bg-white/80" : "hover:bg-white/45"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="kpbaru-mission-bar"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-[#c4551a]"
                    />
                  )}
                  <span
                    className={cn(
                      "font-mono text-sm font-bold pt-1.5 shrink-0 transition-colors",
                      active ? "text-[#c4551a]" : "text-[#0a241e]/30"
                    )}
                  >
                    0{idx + 1}
                  </span>
                  <div className="space-y-2 flex-1">
                    <h3
                      className={cn(
                        "font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.015em] leading-snug transition-colors",
                        active ? "text-[#0a241e]" : "text-[#0a241e]/60"
                      )}
                    >
                      {mission.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#475a53] max-w-[50ch]">
                      {mission.summary}
                    </p>
                  </div>
                  <ArrowRight
                    size={18}
                    weight="bold"
                    className={cn(
                      "mt-2 shrink-0 transition-all duration-300",
                      active ? "text-[#c4551a] translate-x-1" : "text-transparent"
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Synchronized Double-Bezel Editorial Frame with Frosted Caption */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={photo.src}
                initial={reduced ? false : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.36, ease: EASE_CINEMATIC }}
                className="relative"
              >
                <ParallaxImage
                  src={photo.src}
                  alt={photo.alt}
                  aspectClass="aspect-[16/11]"
                  offset={24}
                />
                <div className="luxury-glass-dark absolute bottom-5 left-5 right-5 sm:right-auto rounded-2xl bg-[#0a241e]/78 backdrop-blur-xl px-4 py-3 text-white ring-1 ring-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#f5dfb3]">
                      Pilar 0{activeIdx + 1} · {photo.tag}
                    </p>
                    <p className="text-xs text-white/85 mt-0.5">
                      Desa Kampung Baru, Kecamatan Petir
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. BUMDes Abhipraya Sakti Luxury Asymmetric Lookbook                       */
/* -------------------------------------------------------------------------- */
export function BumdesMagazineLookbook() {
  const { potensi } = useKpBaruCms();
  const [heroProduct, ...sideProducts] = POTENSI_DATA.products;

  return (
    <section className="py-24 md:py-36 bg-white border-b border-[#0a241e]/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-3 text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-[#c4551a]">
              <span className="h-[1.5px] w-8 bg-[#c4551a]" aria-hidden="true" />
              <span>{potensi.manager}</span>
            </div>
            <MaskTextReveal
              as="h2"
              lines={["Peternakan Bebek &", "Unit Pangan Mandiri."]}
              italicLineIndex={1}
              italicClassName="text-[#12362d]"
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.025em] leading-[1.06] text-[#0a241e]"
            />
          </div>
          <MagneticButton
            href="/potensi"
            variant="dark"
            icon={<ArrowUpRight size={16} weight="bold" />}
          >
            Katalog BUMDes
          </MagneticButton>
        </div>

        {/* Asymmetric 7 + 5 Double-Bezel Editorial Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Featured Unit 01: Anak Bebek / Meri */}
          <ScrollRevealBlock className="lg:col-span-7">
            <div className="h-full p-1.5 rounded-[2rem] bg-[#0a241e]/[0.04] ring-1 ring-[#0a241e]/10 shadow-[0_28px_70px_-40px_rgba(10,36,30,0.3)]">
              <div className="h-full rounded-[calc(2rem-0.375rem)] bg-[#f8f7f2] overflow-hidden flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                <div className="p-3 pb-0">
                  <ParallaxImage
                    src={heroProduct.image}
                    alt={heroProduct.name}
                    aspectClass="aspect-[16/10]"
                    offset={20}
                  />
                </div>
                <div className="p-6 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4551a]">
                      Unit Unggulan 01
                    </span>
                    <span className="rounded-full bg-[#0a241e]/8 px-3 py-1 text-[11px] font-semibold text-[#0a241e]">
                      Penetasan Langsung
                    </span>
                  </div>
                  <h3 className="font-display text-3xl sm:text-[2.15rem] font-semibold tracking-[-0.02em] leading-tight text-[#0a241e]">
                    {heroProduct.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#475a53] max-w-[56ch]">
                    {heroProduct.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {heroProduct.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white ring-1 ring-[#0a241e]/10 px-3.5 py-1.5 text-xs font-medium text-[#0a241e]"
                      >
                        <CheckCircle size={14} weight="fill" className="text-[#c4551a]" />
                        <span>{hl}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealBlock>

          {/* Right Stack: Photo-Backed Unit 02 + Unit 03 + Sovereign Concierge Order Card */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            {sideProducts.map((item, idx) => (
              <ScrollRevealBlock key={item.id} delay={(idx + 1) * 0.08}>
                <div className="p-1.5 rounded-[1.75rem] bg-[#0a241e]/[0.035] ring-1 ring-[#0a241e]/10 hover:ring-[#c4551a]/40 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                  <div className="rounded-[calc(1.75rem-0.375rem)] bg-white p-4 sm:p-5 flex items-center gap-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#0a241e] ring-1 ring-[#0a241e]/10">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#c4551a]">
                        Unit 0{idx + 2} · {item.subtitle}
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#0a241e] leading-tight">
                        {item.name}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#475a53] line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollRevealBlock>
            ))}

            {/* Direct Concierge Order Box */}
            <ScrollRevealBlock delay={0.22}>
              <div className="p-1.5 rounded-[1.75rem] bg-[#0a241e]/14 ring-1 ring-[#0a241e]/16">
                <div className="rounded-[calc(1.75rem-0.375rem)] bg-pine-sovereign text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#f5dfb3]">
                      Pemesanan Resmi BUMDes
                    </p>
                    <p className="font-mono text-xl font-bold text-white mt-1 tabular-nums">
                      {potensi.whatsappDisplay}
                    </p>
                  </div>
                  <a
                    href={toWhatsAppUrl(
                      potensi.whatsapp,
                      `Halo ${potensi.manager} Desa Kampung Baru, saya ingin memesan anak bebek (meri) / beras / minyak goreng.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#c4551a] pl-5 pr-2 py-2 text-xs font-semibold text-white hover:bg-[#ad4712] active:scale-[0.98] transition-all duration-300 shrink-0"
                  >
                    <span>Pesan WA</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/18 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <WhatsappLogo size={14} weight="fill" />
                    </span>
                  </a>
                </div>
              </div>
            </ScrollRevealBlock>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. 11-Surat Civic Concierge Directory (No Eyebrow — Clean Rhythm)          */
/* -------------------------------------------------------------------------- */
export function SuratDirectoryAccordion() {
  const [category, setCategory] = useState<"Semua" | "Umum" | "Kependudukan" | "Kesejahteraan">(
    "Semua"
  );
  const [openId, setOpenId] = useState<string>(SURAT_TYPES[0].id);
  const reduced = Boolean(useReducedMotion());

  const visible =
    category === "Semua"
      ? SURAT_TYPES
      : SURAT_TYPES.filter((s) => s.category === category);

  return (
    <section className="py-24 md:py-36 bg-porcelain-glow border-b border-[#0a241e]/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <MaskTextReveal
              as="h2"
              lines={["Direktori 11 Layanan", "Surat Resmi Online."]}
              italicLineIndex={1}
              italicClassName="text-[#c4551a]"
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.025em] leading-[1.06] text-[#0a241e]"
            />
            <p className="text-base leading-relaxed text-[#475a53] max-w-[58ch]">
              Pilih jenis surat untuk memeriksa kelengkapan berkas, lalu ajukan langsung ke WA
              Kantor Desa ({VILLAGE_PROFILE.contact.whatsappDisplay}).
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1.5 rounded-full bg-white p-1.5 ring-1 ring-[#0a241e]/10 shadow-[0_12px_30px_-24px_rgba(10,36,30,0.3)]">
            {(["Semua", "Umum", "Kependudukan", "Kesejahteraan"] as const).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-300",
                    active ? "text-white" : "text-[#475a53] hover:text-[#0a241e]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="kpbaru-surat-cat"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#0a241e]"
                    />
                  )}
                  <span className="relative z-10">
                    {cat === "Semua" ? `Semua (${SURAT_TYPES.length})` : cat}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Double-Bezel Expandable Concierge Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {visible.map((surat) => {
            const expanded = openId === surat.id;
            return (
              <div
                key={surat.id}
                className={cn(
                  "p-1 rounded-[1.5rem] transition-all duration-300",
                  expanded
                    ? "bg-[#c4551a]/12 ring-1 ring-[#c4551a]/45 shadow-[0_20px_50px_-32px_rgba(196,85,26,0.34)]"
                    : "bg-[#0a241e]/[0.03] ring-1 ring-[#0a241e]/10 hover:ring-[#0a241e]/25"
                )}
              >
                <div className="rounded-[calc(1.5rem-0.25rem)] bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenId(expanded ? "" : surat.id)}
                    aria-expanded={expanded}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={cn(
                          "rounded-xl px-3 py-1.5 font-mono text-[11px] font-bold shrink-0 transition-colors",
                          expanded
                            ? "bg-[#c4551a] text-white"
                            : "bg-[#f8f7f2] ring-1 ring-[#0a241e]/10 text-[#0a241e]"
                        )}
                      >
                        {surat.code}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-[15px] font-bold text-[#0a241e] truncate">
                          {surat.name}
                        </p>
                        <p className="text-[11px] text-[#475a53]">{surat.category}</p>
                      </div>
                    </div>
                    <CaretDown
                      size={16}
                      weight="bold"
                      className={cn(
                        "text-[#0a241e] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        expanded && "rotate-180 text-[#c4551a]"
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        initial={reduced ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: EASE_CINEMATIC }}
                        className="px-5 pb-5 pt-1 border-t border-[#0a241e]/8 bg-[#f8f7f2]/65 space-y-4"
                      >
                        <p className="text-xs sm:text-sm leading-relaxed text-[#475a53] pt-3">
                          {surat.shortDesc}
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#0a241e]">
                          {surat.requirements.map((req) => (
                            <li key={req} className="flex items-center gap-2">
                              <CheckCircle size={14} weight="fill" className="text-[#c4551a] shrink-0" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="pt-2 flex items-center justify-between gap-3">
                          <span className="font-mono text-[11px] text-[#475a53]">
                            Gratis · Online 24 Jam
                          </span>
                          <Link
                            href={`/layanan?jenis=${surat.id}`}
                            className="group inline-flex items-center gap-2 rounded-full bg-[#0a241e] pl-4 pr-1.5 py-1.5 text-xs font-semibold text-white hover:bg-[#c4551a] active:scale-[0.98] transition-all duration-300"
                          >
                            <span>Buat Surat Ini</span>
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                              <ArrowRight size={12} weight="bold" />
                            </span>
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Sovereign APBDes Ledger + Monocle-Grade Broadsheet Warta Desa           */
/* -------------------------------------------------------------------------- */
export function ApbdesAndWartaMagazine() {
  const { apbdes, news } = useKpBaruCms();
  const balance = computeApbdesBalance(apbdes);
  const publishedNews = news
    .filter((item) => item.status !== "draft")
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const [lead, ...others] = publishedNews.slice(0, 4);

  return (
    <section className="py-24 md:py-36 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-24">
        {/* Double-Bezel Sovereign APBDes Transparency Strip */}
        <ScrollRevealBlock>
          <div className="p-1.5 rounded-[2rem] bg-[#0a241e]/[0.06] ring-1 ring-[#0a241e]/12 shadow-[0_32px_80px_-42px_rgba(10,36,30,0.42)]">
            <div className="rounded-[calc(2rem-0.375rem)] bg-pine-sovereign text-white p-8 sm:p-11 flex flex-col lg:flex-row lg:items-center justify-between gap-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f5dfb3]">
                  <ChartPieSlice size={16} weight="fill" className="text-[#dd6f2c]" />
                  <span>Transparansi APBDes {apbdes.year}</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.1]">
                  {balance.hasData
                    ? `Pendapatan ${formatRupiah(apbdes.pendapatan)} · Belanja ${formatRupiah(apbdes.belanja)}`
                    : `Keterbukaan Anggaran & Baliho APBDes ${apbdes.year}`}
                </h2>
                <p className="text-sm text-[#d7e2dd] leading-relaxed">
                  {balance.hasData
                    ? `Neraca berjalan ${formatRupiah(balance.silpa)}. Pantau rincian lengkap serta Baliho HD di halaman APBDes.`
                    : "Rincian angka APBDes & Baliho HD dikelola langsung oleh Kaur Keuangan (Muhamad Apriansyah · 0831-1769-9470)."}
                </p>
              </div>

              <div className="shrink-0">
                <MagneticButton
                  href="/apbdes"
                  variant="primary"
                  icon={<ArrowUpRight size={15} weight="bold" />}
                >
                  Buka APBDes
                </MagneticButton>
              </div>
            </div>
          </div>
        </ScrollRevealBlock>

        {/* Monocle-Grade Broadsheet Newspaper Warta Grid */}
        {lead && (
          <div className="space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-7 border-b border-[#0a241e]/20">
              <div className="space-y-1">
                <MaskTextReveal
                  as="h2"
                  lines={["Warta Resmi", "Desa Kampung Baru."]}
                  italicLineIndex={1}
                  italicClassName="text-[#c4551a]"
                  className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.025em] leading-[1.06] text-[#0a241e]"
                />
              </div>
              <MagneticButton
                href="/berita"
                variant="outline"
                icon={<Newspaper size={16} weight="bold" />}
              >
                Arsip Warta ({publishedNews.length})
              </MagneticButton>
            </div>

            {/* Lead Story: Double-Bezel Horizontal 7 / 5 Broadsheet Feature */}
            <ScrollRevealBlock>
              <Link
                href={`/berita?artikel=${lead.slug}`}
                className="group block p-1.5 rounded-[2rem] bg-[#0a241e]/[0.035] ring-1 ring-[#0a241e]/10 hover:ring-[#c4551a]/45 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_26px_65px_-40px_rgba(10,36,30,0.32)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-[calc(2rem-0.375rem)] bg-[#f8f7f2] p-4 sm:p-6">
                  <div className="lg:col-span-7">
                    <ParallaxImage
                      src={lead.image}
                      alt={lead.title}
                      aspectClass="aspect-[16/10]"
                      offset={18}
                    />
                  </div>
                  <div className="lg:col-span-5 space-y-4 px-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      {lead.featured && (
                        <span className="rounded-full bg-[#c4551a] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                          Sorotan Utama
                        </span>
                      )}
                      <span className="font-mono font-semibold text-[#0a241e]">
                        {lead.category} · {lead.date}
                      </span>
                    </div>
                    <h3 className="font-display text-3xl sm:text-[2.2rem] font-semibold tracking-[-0.02em] text-[#0a241e] group-hover:text-[#c4551a] transition-colors leading-[1.12]">
                      {lead.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#475a53]">{lead.excerpt}</p>
                    <div className="pt-3 border-t border-[#0a241e]/10 flex items-center justify-between text-xs font-semibold text-[#0a241e]">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[#475a53]">
                        <Eye size={14} />
                        {lead.views || 1} pembaca
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#c4551a] group-hover:translate-x-1 transition-transform duration-300">
                        Baca Selengkapnya <ArrowRight size={14} weight="bold" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </ScrollRevealBlock>

            {/* 3 Balanced Editorial Columns Below */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {others.map((article, idx) => {
                const useNativeImg =
                  article.image.startsWith("data:") || article.image.startsWith("http");
                return (
                  <ScrollRevealBlock key={article.slug} delay={idx * 0.06}>
                    <Link
                      href={`/berita?artikel=${article.slug}`}
                      className="group block h-full p-1.5 rounded-[1.75rem] bg-[#0a241e]/[0.035] ring-1 ring-[#0a241e]/10 hover:ring-[#c4551a]/45 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    >
                      <div className="flex flex-col h-full rounded-[calc(1.75rem-0.375rem)] bg-white overflow-hidden">
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0a241e]">
                          {useNativeImg ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={article.image}
                              alt={article.title}
                              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />
                          ) : (
                            <Image
                              src={article.image}
                              alt={article.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />
                          )}
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            <p className="font-mono text-[11px] font-semibold text-[#c4551a]">
                              {article.category} · {article.date}
                            </p>
                            <h3 className="font-display text-2xl font-semibold leading-snug text-[#0a241e] group-hover:text-[#c4551a] transition-colors line-clamp-2">
                              {article.title}
                            </h3>
                            <p className="text-xs leading-relaxed text-[#475a53] line-clamp-2">
                              {article.excerpt}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#0a241e] group-hover:text-[#c4551a] inline-flex items-center gap-1.5 pt-3 border-t border-[#0a241e]/8 transition-colors">
                            Baca artikel <ArrowUpRight size={13} weight="bold" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </ScrollRevealBlock>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
