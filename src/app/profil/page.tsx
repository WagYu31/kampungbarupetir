import type { Metadata } from "next";
import React from "react";
import { CheckCircle, ClockCounterClockwise, MapPin } from "@phosphor-icons/react/dist/ssr";
import {
  DepthSpotlightCard,
  MaskTextReveal,
  PageIntro,
  ParallaxImage,
  ScrollRevealBlock,
} from "@/components/ui/motion-primitives";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { ProfilStatsLive, SotkGridLive } from "./profil-live-client";

export const metadata: Metadata = {
  title: "Profil & SOTK",
  description:
    "Profil lengkap, sejarah pemekaran 1980 dari Desa Nagara Padang, estafet 5 Kepala Desa, visi misi, dan struktur 9 aparatur Pemerintah Desa Kampung Baru Kecamatan Petir Kabupaten Serang.",
};

export default function ProfilPage() {
  const { leader, history, vision, missions } = VILLAGE_PROFILE;

  return (
    <>
      <PageIntro
        eyebrow="Profil Pemerintahan"
        titleLines={["Profil & Aparatur", "Desa Kampung Baru."]}
        description={`Mengenal sejarah pemekaran sejak ${history.splitYear} dari ${history.originVillage}, visi Mandiri dan Sejahtera, data 3.112 penduduk, serta struktur aparatur Desa Kampung Baru.`}
      />

      {/* Demografi & Wilayah */}
      <section className="py-24 bg-[#f8f7f2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProfilStatsLive />

          {/* Sambutan Kepala Desa & Sejarah 1980 */}
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <ParallaxImage
                src="/images/balai-kpbaru.jpg"
                alt="Balai Desa Kampung Baru Kecamatan Petir Kabupaten Serang"
                aspectClass="aspect-[16/11]"
                offset={26}
              />
              <div className="rounded-[1.5rem] bg-white ring-1 ring-[#0a241e]/10 p-6 space-y-2 shadow-[0_18px_45px_-34px_rgba(10,36,30,0.28)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#c4551a]">
                  <MapPin size={15} weight="fill" aria-hidden="true" />
                  <span>Sejarah Pemekaran ({history.splitYear})</span>
                </div>
                <p className="text-sm leading-relaxed text-[#475a53]">{history.summary}</p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <MaskTextReveal
                as="h2"
                lines={["Sambutan Kepala Desa", `${leader.name} (${leader.period})`]}
                italicLineIndex={1}
                italicClassName="text-[#c4551a]"
                className="text-3xl sm:text-5xl font-semibold tracking-[-0.02em] leading-[1.08] text-[#0a241e]"
              />
              <div className="space-y-4 text-base leading-relaxed text-[#475a53]">
                {leader.greeting.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Timeline Estafet 5 Kepala Desa (1980 - Sekarang) */}
          <div className="mt-16 space-y-6">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#c4551a]">
              <ClockCounterClockwise size={16} weight="bold" />
              <span>Estafet Kepemimpinan Kepala Desa Sejak {history.splitYear}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {history.leadersTimeline.map((item, idx) => (
                <ScrollRevealBlock key={item.name} delay={idx * 0.05}>
                  <DepthSpotlightCard
                    dark={Boolean(item.current)}
                    tilt={3}
                    className="h-full"
                    innerClassName="p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={
                          item.current
                            ? "rounded-full bg-[#c4551a] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white"
                            : "rounded-full bg-[#0a241e]/8 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#0a241e]"
                        }
                      >
                        Ke-{item.order}
                      </span>
                      <span
                        className={
                          item.current
                            ? "font-mono text-[11px] font-semibold text-[#f5dfb3]"
                            : "font-mono text-[11px] font-semibold text-[#c4551a]"
                        }
                      >
                        {item.tenure}
                      </span>
                    </div>
                    <div>
                      <h3
                        className={
                          item.current
                            ? "font-display text-2xl font-semibold text-white"
                            : "font-display text-2xl font-semibold text-[#0a241e]"
                        }
                      >
                        Bapak {item.name}
                      </h3>
                      <p
                        className={
                          item.current
                            ? "mt-1.5 text-xs leading-relaxed text-[#d7e2dd]"
                            : "mt-1.5 text-xs leading-relaxed text-[#475a53]"
                        }
                      >
                        {item.note}
                      </p>
                    </div>
                  </DepthSpotlightCard>
                </ScrollRevealBlock>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Visi & 3 Misi */}
      <section className="py-24 bg-white border-y border-[#0a241e]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-4">
            <MaskTextReveal
              as="h2"
              lines={["Visi & Tiga Misi", "Desa Kampung Baru."]}
              italicLineIndex={1}
              italicClassName="text-[#c4551a]"
              className="text-3xl sm:text-5xl font-semibold tracking-[-0.02em] text-[#0a241e]"
            />
            <p className="font-display text-2xl italic leading-relaxed text-[#0a241e]">{vision}</p>
          </div>

          <div className="p-1.5 rounded-[2rem] bg-[#0a241e]/[0.05] ring-1 ring-[#0a241e]/12">
            <div className="rounded-[calc(2rem-0.375rem)] bg-pine-sovereign p-7 sm:p-10 text-white">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-[#f5dfb3] mb-6">
                Misi Pembangunan Desa Kampung Baru
              </h3>
              <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {missions.map((mission, idx) => (
                  <li
                    key={mission.id}
                    className="flex flex-col gap-3 rounded-2xl ring-1 ring-white/12 bg-white/[0.045] p-5 text-sm leading-relaxed text-[#d7e2dd]"
                  >
                    <div className="flex items-center gap-2 text-[#f5dfb3] font-mono text-xs font-bold">
                      <CheckCircle size={18} weight="fill" className="text-[#dd6f2c]" aria-hidden="true" />
                      <span>MISI 0{idx + 1}</span>
                    </div>
                    <p className="font-display text-xl font-semibold text-white">{mission.title}</p>
                    <p className="text-xs leading-relaxed text-[#d7e2dd]">{mission.summary}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Struktur Aparatur Desa (Live SOTK) */}
      <section id="sotk" className="py-24 bg-[#f8f7f2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <MaskTextReveal
              as="h2"
              lines={["Struktur Aparatur Desa", "(SOTK Kampung Baru)."]}
              italicLineIndex={1}
              italicClassName="text-[#c4551a]"
              className="text-3xl sm:text-5xl font-semibold tracking-[-0.02em] text-[#0a241e]"
            />
            <p className="mt-3 text-base text-[#475a53]">
              Seluruh aparatur dan pimpinan lembaga Desa Kampung Baru siap melayani warga di 13 RT
              dan 4 RW dengan profesional dan transparan.
            </p>
          </div>
          <SotkGridLive />
        </div>
      </section>
    </>
  );
}
