"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle, FilePdf, Scales, WhatsappLogo, X } from "@phosphor-icons/react";
import {
  DepthSpotlightCard,
  MaskTextReveal,
  ScrollRevealBlock,
} from "@/components/ui/motion-primitives";
import { computeApbdesBalance, useKpBaruCms } from "@/lib/kpbaru-store";
import { APBDES_2026, VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { formatPhoneDisplay, formatRupiah, toWhatsAppUrl } from "@/lib/utils";

export function ApbdesLiveClient() {
  const cms = useKpBaruCms();
  const apb = cms.apbdes;
  const balance = computeApbdesBalance(apb);
  const kaurKeuangan = cms.officials.find((o) => o.id === "kaur-keuangan");
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cards = [
    {
      label: "Total Pendapatan Desa",
      amount: apb.pendapatan,
      note: APBDES_2026.pillars[0].note,
      dark: false,
    },
    {
      label: "Total Belanja Desa",
      amount: apb.belanja,
      note: APBDES_2026.pillars[1].note,
      dark: true,
    },
    {
      label: "Penerimaan Pembiayaan",
      amount: apb.penerimaanPembiayaan,
      note: APBDES_2026.pillars[2].note,
      dark: false,
    },
    {
      label: "Pengeluaran Pembiayaan",
      amount: apb.pengeluaranPembiayaan,
      note: APBDES_2026.pillars[3].note,
      dark: false,
    },
  ];

  return (
    <section className="py-20 bg-[#faf9f5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {balance.hasData ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {cards.map((item, idx) => (
                <ScrollRevealBlock key={item.label} delay={idx * 0.06}>
                  <DepthSpotlightCard
                    dark={item.dark}
                    tilt={4}
                    className="h-full"
                    innerClassName="p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p
                        className={
                          item.dark
                            ? "text-xs font-semibold text-emerald-300"
                            : "text-xs font-semibold text-slate-500"
                        }
                      >
                        {item.label}
                      </p>
                      <p
                        className={
                          item.dark
                            ? "mt-2 font-mono text-2xl font-bold text-white tabular-nums"
                            : "mt-2 font-mono text-2xl font-bold text-[#0d2b24] tabular-nums"
                        }
                      >
                        {formatRupiah(item.amount)}
                      </p>
                    </div>
                    <p
                      className={
                        item.dark
                          ? "text-xs leading-relaxed text-slate-300"
                          : "text-xs leading-relaxed text-slate-600"
                      }
                    >
                      {item.note}
                    </p>
                  </DepthSpotlightCard>
                </ScrollRevealBlock>
              ))}
            </div>

            <div className="p-1.5 rounded-[2rem] bg-[#0d2b24]/[0.05] ring-1 ring-[#0d2b24]/10">
              <div className="rounded-[calc(2rem-0.375rem)] bg-white p-7 sm:p-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#0d2b24]/10">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700/10 text-emerald-800">
                      <Scales size={22} weight="light" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-bold tracking-tight text-[#0d2b24]">
                        Verifikasi Neraca APBDes {apb.year}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Perhitungan mencakup Pendapatan, Belanja, dan Pembiayaan Desa
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-700/10 px-4 py-1.5 text-xs font-bold text-emerald-800">
                    <CheckCircle size={15} weight="fill" aria-hidden="true" />
                    <span>
                      {balance.silpa === 0 ? "Berimbang · " : ""}SiLPA {formatRupiah(balance.silpa)}
                    </span>
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-5 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      Sisi Sumber Dana
                    </p>
                    <div className="flex justify-between text-sm text-slate-700">
                      <span>Total Pendapatan Desa</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatRupiah(apb.pendapatan)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-slate-700">
                      <span>Penerimaan Pembiayaan</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatRupiah(apb.penerimaanPembiayaan)}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-[#0d2b24]/10 flex justify-between text-sm font-bold text-[#0d2b24]">
                      <span>Total Sumber Dana</span>
                      <span className="font-mono tabular-nums text-emerald-800">
                        {formatRupiah(balance.totalSumberDana)}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-5 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0d2b24]">
                      Sisi Penggunaan Dana
                    </p>
                    <div className="flex justify-between text-sm text-slate-700">
                      <span>Total Belanja Desa</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatRupiah(apb.belanja)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-slate-700">
                      <span>Pengeluaran Pembiayaan</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatRupiah(apb.pengeluaranPembiayaan)}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-[#0d2b24]/10 flex justify-between text-sm font-bold text-[#0d2b24]">
                      <span>Total Penggunaan Dana</span>
                      <span className="font-mono tabular-nums text-[#0d2b24]">
                        {formatRupiah(balance.totalPenggunaan)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-3xl bg-white border border-[#0d2b24]/12 p-7 sm:p-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Scales size={14} weight="fill" />
              <span>Menunggu Input Resmi Operator TA {apb.year}</span>
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#0d2b24]">
              Rincian Angka APBDes {apb.year} Segera Ditayangkan
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 max-w-2xl">
              Data angka rincian APBDes {apb.year} belum dipublikasikan. Operator Desa Kampung Baru
              dapat langsung mengisi postur Pendapatan, Belanja, Pembiayaan, serta mengunggah
              gambar Baliho HD melalui <strong>Portal Administrator (/admin)</strong>.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 rounded-3xl border border-[#0d2b24]/15 bg-white p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3 text-emerald-800">
              <FilePdf size={24} weight="light" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#0d2b24]">
                Infografis / Baliho APBDes {apb.year} (HD)
              </h3>
            </div>
            {apb.balihoImage ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="block w-full overflow-hidden rounded-2xl border border-[#0d2b24]/10 bg-[#faf9f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={apb.balihoImage}
                  alt={`Baliho APBDes ${apb.year} Desa Kampung Baru`}
                  className="w-full max-h-96 object-contain"
                />
              </button>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#0d2b24]/20 bg-[#faf9f5] p-6 space-y-2">
                <p className="text-sm leading-relaxed text-slate-600">{APBDES_2026.balihoStatus}</p>
                <p className="text-xs text-slate-500">
                  Operator ({VILLAGE_PROFILE.contact.picName}) dapat langsung mengunggah gambar
                  baliho melalui menu <strong>Portal Administrator (/admin)</strong>.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <DepthSpotlightCard dark tilt={3} innerClassName="p-7 space-y-4">
              <MaskTextReveal
                as="h3"
                lines={["Saluran Informasi", "Keuangan Desa."]}
                className="text-2xl font-bold text-white"
              />
              <p className="text-sm leading-relaxed text-slate-300">
                Masyarakat yang membutuhkan penjelasan rincian bidang pembangunan maupun realisasi
                APBDes dapat menghubungi Kaur Keuangan Desa Kampung Baru.
              </p>
              {kaurKeuangan && (
                <div className="pt-3 border-t border-white/12 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-amber-300 font-semibold">{kaurKeuangan.role}</p>
                    <p className="text-sm font-bold text-white">{kaurKeuangan.name}</p>
                    <p className="font-mono text-xs text-slate-300">
                      {formatPhoneDisplay(kaurKeuangan.phone || "083117699470")}
                    </p>
                  </div>
                  <a
                    href={toWhatsAppUrl(
                      kaurKeuangan.phone || "083117699470",
                      `Assalamualaikum Kaur Keuangan Desa Kampung Baru (${kaurKeuangan.name}), saya ingin bertanya mengenai informasi APBDes ${apb.year}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#04141f] hover:bg-emerald-400 transition-colors"
                  >
                    <WhatsappLogo size={15} weight="fill" aria-hidden="true" />
                    <span>Hubungi</span>
                  </a>
                </div>
              )}
            </DepthSpotlightCard>
          </div>
        </div>
      </div>

      {lightboxOpen && apb.balihoImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2b24]/85 backdrop-blur-md p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Tutup tampilan baliho"
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0d2b24]"
          >
            <X size={18} weight="bold" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={apb.balihoImage}
            alt={`Baliho APBDes ${apb.year} Desa Kampung Baru`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </section>
  );
}
