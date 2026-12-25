"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Check,
  ClockCountdown,
  Copy,
  Database,
  Globe,
  LockKey,
  ShieldCheck,
  WhatsappLogo,
} from "@phosphor-icons/react";
import {
  DEFAULT_LICENSE_EXPIRES_AT,
  getLicenseStatus,
  LICENSE_SUPPORT_WA,
  LICENSE_SUPPORT_WA_DISPLAY,
  type LicenseStatus,
} from "@/lib/license";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { toWhatsAppUrl } from "@/lib/utils";

export function LicenseLockScreen({ expiresAtFormatted }: { expiresAtFormatted: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const waUrl = toWhatsAppUrl(
    LICENSE_SUPPORT_WA,
    `Halo Tim Pengembang, saya dari ${VILLAGE_PROFILE.fullName} (${VILLAGE_PROFILE.domain}) ingin mengonfirmasi perpanjangan layanan tahunan website dan domain agar segera dibuka kembali.`
  );

  async function handleCopyWa() {
    try {
      await navigator.clipboard.writeText(LICENSE_SUPPORT_WA);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="license-lock-title"
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#081c17] bg-pine-sovereign p-4 sm:p-6"
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-12%] left-1/2 -translate-x-1/2 h-[380px] w-[520px] rounded-full bg-amber-400/14 blur-[120px]" />
        <div className="absolute bottom-[-15%] right-[-10%] h-[340px] w-[340px] rounded-full bg-emerald-500/12 blur-[110px]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl my-auto">
        <div className="p-2 rounded-[2.25rem] bg-white/[0.06] ring-1 ring-white/15 shadow-[0_36px_90px_-24px_rgba(0,0,0,0.85)]">
          <div className="rounded-[calc(2.25rem-0.5rem)] bg-gradient-to-b from-[#10322a] to-[#0b241e] p-6 sm:p-10 text-white border border-white/10 space-y-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/images/logo-serang.png"
                  alt="Lambang Kabupaten Serang"
                  width={26}
                  height={32}
                  className="h-8 w-auto object-contain"
                />
                <div>
                  <p className="text-xs font-bold tracking-tight text-white">
                    {VILLAGE_PROFILE.fullName}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400">{VILLAGE_PROFILE.domain}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/12 px-3 py-1 text-[11px] font-semibold text-amber-200">
                <ClockCountdown size={13} weight="fill" />
                <span>Berakhir {expiresAtFormatted}</span>
              </span>
            </div>

            <div className="text-center space-y-4">
              <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-amber-400/20 blur-xl"
                />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-300/40 bg-gradient-to-br from-amber-400/25 via-amber-500/15 to-emerald-500/10 text-amber-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
                  <LockKey size={42} weight="duotone" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-2.5 max-w-xl mx-auto">
                <h1
                  id="license-lock-title"
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight"
                >
                  Akses Website Sementara Dikunci
                </h1>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300">
                  Masa aktif paket tahunan{" "}
                  <strong className="text-white">
                    Domain ({VILLAGE_PROFILE.domain}), Server Cloud, Database, &amp; Pemeliharaan
                  </strong>{" "}
                  telah selesai. Mohon lakukan perpanjangan agar layanan 11 surat online warga,
                  berita desa, dan domain resmi segera aktif kembali tanpa kendala.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-bold">
                  <Database size={15} weight="fill" />
                  <span>Data 100% Aman</span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-slate-300">
                  Seluruh berita, foto SOTK, APBDes, dan arsip surat tersimpan utuh tidak dihapus.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold">
                  <ShieldCheck size={15} weight="fill" />
                  <span>Aktif &lt; 15 Menit</span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-slate-300">
                  Gembok langsung terbuka otomatis segera setelah perpanjangan dikonfirmasi.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-sky-300 text-xs font-bold">
                  <Globe size={15} weight="fill" />
                  <span>Jaga Domain Resmi</span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-slate-300">
                  Perpanjangan tepat waktu mencegah domain desa hangus dan diambil pihak lain.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/15 via-emerald-600/10 to-transparent p-5 sm:p-6 text-center space-y-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                  Layanan Perpanjangan &amp; Aktivasi Cepat
                </p>
                <p className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-white tabular-nums">
                  {LICENSE_SUPPORT_WA_DISPLAY}
                </p>
                <p className="text-xs text-slate-300">
                  Hubungi pengembang melalui WhatsApp untuk rincian perpanjangan &amp; aktivasi
                  kembali hari ini.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3.5 text-sm font-bold text-[#04141f] shadow-[0_14px_34px_-10px_rgba(16,185,129,0.75)] hover:bg-emerald-400 active:scale-[0.98] transition-all"
                >
                  <WhatsappLogo size={20} weight="fill" aria-hidden="true" />
                  <span>Hubungi &amp; Perpanjang via WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyWa}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={15} weight="bold" className="text-emerald-300" />
                      <span>Nomor WA Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy size={15} />
                      <span>Salin Nomor WA</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LicenseGate() {
  const [status, setStatus] = useState<LicenseStatus>(() =>
    getLicenseStatus(Date.now(), DEFAULT_LICENSE_EXPIRES_AT, false)
  );

  useEffect(() => {
    let active = true;
    fetch("/api/license", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LicenseStatus | null) => {
        if (active && data && typeof data.locked === "boolean") {
          setStatus(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!status.locked) return null;

  return <LicenseLockScreen expiresAtFormatted={status.expiresAtFormatted} />;
}
