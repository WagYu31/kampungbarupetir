"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Briefcase,
  CalendarBlank,
  GraduationCap,
  IdentificationCard,
  MapPin,
  SquaresFour,
  TreeStructure,
  UsersThree,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import {
  DepthSpotlightCard,
  EASE_CINEMATIC,
  ScrollRevealBlock,
} from "@/components/ui/motion-primitives";
import { useKpBaruCms, type ManagedOfficial } from "@/lib/kpbaru-store";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { cn, formatPhoneDisplay, toWhatsAppUrl } from "@/lib/utils";

type FilterGroup = "Semua" | "Pimpinan & BPD" | "Sekretariat & Kaur" | "Kasi & Kadus";

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(H\.|Hj\.|Drs\.|Ir\.)\s*/i, "")
    .replace(/,.*$/, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function ProfilStatsLive() {
  const { profile } = useKpBaruCms();
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        {
          label: "Total Penduduk",
          value: profile.population.toLocaleString("id-ID"),
          sub: `${profile.households} Kepala Keluarga`,
        },
        {
          label: "Komposisi Gender",
          value: `${profile.male.toLocaleString("id-ID")} L`,
          sub: `${profile.female.toLocaleString("id-ID")} Perempuan`,
        },
        {
          label: "Luas Wilayah",
          value: `${profile.areaHa.toLocaleString("id-ID")} Ha`,
          sub: "Kecamatan Petir, Serang",
        },
        {
          label: "Wilayah Administratif",
          value: `${profile.rt} RT`,
          sub: `Tersebar di ${profile.rw} RW`,
        },
      ].map((item, idx) => (
        <ScrollRevealBlock key={item.label} delay={idx * 0.05}>
          <DepthSpotlightCard tilt={4} className="h-full" innerClassName="p-5 sm:p-6">
            <p className="text-xs font-semibold text-slate-500">{item.label}</p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-[#0d2b24] tabular-nums">
              {item.value}
            </p>
            <p className="mt-1 text-xs text-slate-600">{item.sub}</p>
          </DepthSpotlightCard>
        </ScrollRevealBlock>
      ))}
    </div>
  );
}

function OfficialCard({
  person,
  onInspect,
}: {
  person: ManagedOfficial;
  onInspect: (person: ManagedOfficial) => void;
}) {
  const initials = getInitials(person.name);
  const isLeader = person.tier === "pimpinan" || person.tier === "bpd";
  const showPersonalPhone = person.showPhonePublic !== false && Boolean(person.phone?.trim());
  const waTarget = showPersonalPhone ? person.phone : VILLAGE_PROFILE.contact.whatsapp;
  const st = person.status || "Aktif";

  return (
    <DepthSpotlightCard
      dark={isLeader}
      tilt={4}
      className="h-full"
      innerClassName="p-6 flex flex-col justify-between gap-4"
    >
      <div className="space-y-3.5">
        <button
          type="button"
          onClick={() => onInspect(person)}
          className="w-full text-left flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-2xl"
        >
          {person.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={person.photo}
              alt={`${person.role} ${person.name}`}
              className="h-16 w-16 shrink-0 rounded-2xl object-cover object-top ring-1 ring-white/20"
            />
          ) : (
            <div
              className={
                isLeader
                  ? "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#c4551a]/25 ring-1 ring-[#d4b06a]/40 font-display font-bold text-xl text-[#f5dfb3]"
                  : "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0a241e] font-display font-bold text-xl text-[#f5dfb3]"
              }
            >
              {initials || <UsersThree size={22} weight="light" />}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p
                className={
                  isLeader
                    ? "text-xs font-semibold text-[#f5dfb3]"
                    : "text-xs font-semibold text-[#c4551a]"
                }
              >
                {person.role}
              </p>
              {st !== "Aktif" && (
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-[#0d2b24]">
                  {st}
                </span>
              )}
            </div>
            <h3
              className={
                isLeader
                  ? "mt-0.5 text-lg font-bold tracking-tight text-white truncate"
                  : "mt-0.5 text-lg font-bold tracking-tight text-[#0d2b24] truncate"
              }
            >
              {person.name}
            </h3>
            {(person.workArea || person.period) && (
              <p
                className={
                  isLeader
                    ? "mt-0.5 text-[11px] text-slate-300 truncate"
                    : "mt-0.5 text-[11px] text-slate-500 truncate"
                }
              >
                {[person.workArea, person.period].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </button>

        {person.duties && (
          <p
            className={
              isLeader
                ? "text-xs leading-relaxed text-slate-300 line-clamp-2"
                : "text-xs leading-relaxed text-slate-600 line-clamp-2"
            }
          >
            {person.duties}
          </p>
        )}
      </div>

      <div
        className={
          isLeader
            ? "flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-white/12 text-xs"
            : "flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#0d2b24]/8 text-xs"
        }
      >
        <button
          type="button"
          onClick={() => onInspect(person)}
          className={
            isLeader
              ? "font-semibold text-emerald-300 hover:underline"
              : "font-semibold text-emerald-800 hover:underline"
          }
        >
          Detail &amp; Tupoksi
        </button>

        <a
          href={toWhatsAppUrl(
            waTarget,
            `Assalamualaikum ${person.role} Desa Kampung Baru (${person.name}), saya warga Desa Kampung Baru ingin berkonsultasi.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className={
            isLeader
              ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 font-semibold text-[#04141f] hover:bg-emerald-400 transition-colors"
              : "inline-flex items-center gap-1.5 rounded-full bg-emerald-700/10 px-3 py-1.5 font-semibold text-emerald-900 hover:bg-emerald-700 hover:text-white transition-colors"
          }
        >
          <WhatsappLogo size={14} weight="fill" aria-hidden="true" />
          <span>{showPersonalPhone ? formatPhoneDisplay(person.phone) : "WA Kantor"}</span>
        </a>
      </div>
    </DepthSpotlightCard>
  );
}

export function SotkGridLive() {
  const { officials } = useKpBaruCms();
  const reduced = Boolean(useReducedMotion());
  const [group, setGroup] = useState<FilterGroup>("Semua");
  const [layout, setLayout] = useState<"hierarchy" | "grid">("hierarchy");
  const [selected, setSelected] = useState<ManagedOfficial | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const activeOfficials = useMemo(
    () => officials.filter((o) => (o.status || "Aktif") !== "Nonaktif"),
    [officials]
  );

  const filtered = useMemo(() => {
    if (group === "Semua") return activeOfficials;
    if (group === "Pimpinan & BPD") {
      return activeOfficials.filter((o) => o.tier === "pimpinan" || o.tier === "bpd");
    }
    if (group === "Sekretariat & Kaur") {
      return activeOfficials.filter((o) => o.tier === "sekretariat" || o.tier === "kaur");
    }
    return activeOfficials.filter((o) => o.tier === "kasi" || o.tier === "kadus");
  }, [activeOfficials, group]);

  const leaders = activeOfficials.filter((o) => o.tier === "pimpinan" || o.tier === "bpd");
  const sekretariat = activeOfficials.filter((o) => o.tier === "sekretariat");
  const kaur = activeOfficials.filter((o) => o.tier === "kaur");
  const kasi = activeOfficials.filter((o) => o.tier === "kasi");
  const kadus = activeOfficials.filter((o) => o.tier === "kadus");

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(["Semua", "Pimpinan & BPD", "Sekretariat & Kaur", "Kasi & Kadus"] as const).map(
            (item) => {
              const active = group === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setGroup(item);
                    if (item !== "Semua") setLayout("grid");
                  }}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[#0d2b24] text-white"
                      : "border border-[#0d2b24]/12 bg-white text-slate-700 hover:border-emerald-700/40"
                  )}
                >
                  {item}
                </button>
              );
            }
          )}
        </div>

        <div className="inline-flex self-start rounded-full border border-[#0d2b24]/12 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setGroup("Semua");
              setLayout("hierarchy");
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors",
              layout === "hierarchy" && group === "Semua"
                ? "bg-[#0d2b24] text-white"
                : "text-slate-600 hover:text-[#0d2b24]"
            )}
          >
            <TreeStructure size={14} />
            <span>Bagan Hirarki</span>
          </button>
          <button
            type="button"
            onClick={() => setLayout("grid")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors",
              layout === "grid" || group !== "Semua"
                ? "bg-[#0d2b24] text-white"
                : "text-slate-600 hover:text-[#0d2b24]"
            )}
          >
            <SquaresFour size={14} />
            <span>Semua Kartu</span>
          </button>
        </div>
      </div>

      {layout === "hierarchy" && group === "Semua" ? (
        <div className="space-y-10">
          {leaders.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
                Pimpinan Pemerintahan &amp; BPD
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {leaders.map((person, idx) => (
                  <ScrollRevealBlock key={person.id} delay={idx * 0.05}>
                    <OfficialCard person={person} onInspect={setSelected} />
                  </ScrollRevealBlock>
                ))}
              </div>
            </div>
          )}

          {sekretariat.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
                Sekretariat Desa
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {sekretariat.map((person, idx) => (
                  <ScrollRevealBlock key={person.id} delay={idx * 0.05}>
                    <OfficialCard person={person} onInspect={setSelected} />
                  </ScrollRevealBlock>
                ))}
              </div>
            </div>
          )}

          {kaur.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
                Kepala Urusan (Kaur)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {kaur.map((person, idx) => (
                  <ScrollRevealBlock key={person.id} delay={idx * 0.04}>
                    <OfficialCard person={person} onInspect={setSelected} />
                  </ScrollRevealBlock>
                ))}
              </div>
            </div>
          )}

          {kasi.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
                Pelaksana Teknis (Kepala Seksi)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {kasi.map((person, idx) => (
                  <ScrollRevealBlock key={person.id} delay={idx * 0.04}>
                    <OfficialCard person={person} onInspect={setSelected} />
                  </ScrollRevealBlock>
                ))}
              </div>
            </div>
          )}

          {kadus.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
                Pelaksana Kewilayahan (Kepala Dusun)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {kadus.map((person, idx) => (
                  <ScrollRevealBlock key={person.id} delay={idx * 0.04}>
                    <OfficialCard person={person} onInspect={setSelected} />
                  </ScrollRevealBlock>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((person, idx) => (
            <ScrollRevealBlock key={person.id} delay={idx * 0.04}>
              <OfficialCard person={person} onInspect={setSelected} />
            </ScrollRevealBlock>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sotk-modal-name"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2b24]/75 backdrop-blur-md p-4"
          >
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-[2rem] bg-white shadow-2xl"
            >
              <div className="relative bg-[#0d2b24] p-6 sm:p-7 text-white flex items-center gap-4">
                {selected.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.photo}
                    alt={selected.name}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover object-top ring-2 ring-[#d4b06a]/50"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-300/30 font-bold text-2xl text-amber-200">
                    {getInitials(selected.name) || <UsersThree size={28} weight="light" />}
                  </div>
                )}
                <div className="min-w-0 pr-8">
                  <p className="text-xs font-semibold text-amber-300">{selected.role}</p>
                  <h3 id="sotk-modal-name" className="mt-0.5 text-xl font-bold tracking-tight">
                    {selected.name}
                  </h3>
                  {selected.status && selected.status !== "Aktif" && (
                    <span className="mt-1 inline-block rounded-full bg-amber-400 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0d2b24]">
                      Status: {selected.status}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Tutup detail aparatur"
                  className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <X size={17} weight="bold" />
                </button>
              </div>

              <div className="p-6 sm:p-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {selected.workArea && (
                    <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-3 flex items-start gap-2">
                      <MapPin size={15} className="text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10.5px] text-slate-500">Bidang / Wilayah</p>
                        <p className="font-semibold text-[#0d2b24]">{selected.workArea}</p>
                      </div>
                    </div>
                  )}
                  {selected.period && (
                    <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-3 flex items-start gap-2">
                      <CalendarBlank size={15} className="text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10.5px] text-slate-500">Masa Jabatan</p>
                        <p className="font-semibold text-[#0d2b24]">{selected.period}</p>
                      </div>
                    </div>
                  )}
                  {selected.education && (
                    <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-3 flex items-start gap-2">
                      <GraduationCap size={15} className="text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10.5px] text-slate-500">Pendidikan</p>
                        <p className="font-semibold text-[#0d2b24]">{selected.education}</p>
                      </div>
                    </div>
                  )}
                  {selected.nipd && (
                    <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-3 flex items-start gap-2">
                      <IdentificationCard size={15} className="text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10.5px] text-slate-500">NRPD / NIP</p>
                        <p className="font-mono font-semibold text-[#0d2b24]">{selected.nipd}</p>
                      </div>
                    </div>
                  )}
                </div>

                {selected.duties && (
                  <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-4 space-y-1.5">
                    <p className="text-xs font-bold text-[#0d2b24] flex items-center gap-1.5">
                      <Briefcase size={15} className="text-emerald-700" />
                      <span>Tugas Pokok &amp; Fungsi (Tupoksi)</span>
                    </p>
                    <p className="text-sm leading-relaxed text-slate-700">{selected.duties}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#0d2b24]/10">
                  <div className="text-xs text-slate-600">
                    <p className="font-semibold text-[#0d2b24]">Kontak Pelayanan</p>
                    <p className="font-mono">
                      {selected.showPhonePublic !== false && selected.phone
                        ? formatPhoneDisplay(selected.phone)
                        : `${VILLAGE_PROFILE.contact.whatsappDisplay} (Kantor Desa)`}
                    </p>
                  </div>
                  <a
                    href={toWhatsAppUrl(
                      selected.showPhonePublic !== false && selected.phone
                        ? selected.phone
                        : VILLAGE_PROFILE.contact.whatsapp,
                      `Assalamualaikum ${selected.role} Desa Kampung Baru (${selected.name}), saya warga Desa Kampung Baru ingin berkonsultasi.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
                  >
                    <WhatsappLogo size={16} weight="fill" />
                    <span>Hubungi via WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
