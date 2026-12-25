"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle, FileText, WhatsappLogo } from "@phosphor-icons/react";
import { SURAT_TYPES, VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { addSuratRequestLog } from "@/lib/kpbaru-store";
import { cn, toWhatsAppUrl } from "@/lib/utils";

export function LayananSuratClient() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("jenis") || SURAT_TYPES[0].id;
  const validInitial = SURAT_TYPES.some((s) => s.id === initialId) ? initialId : SURAT_TYPES[0].id;

  const [selectedId, setSelectedId] = useState(validInitial);
  const [nama, setNama] = useState("");
  const [nik, setNik] = useState("");
  const [rtrw, setRtrw] = useState("");
  const [phone, setPhone] = useState("");
  const [extras, setExtras] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const activeSurat = useMemo(
    () => SURAT_TYPES.find((s) => s.id === selectedId) || SURAT_TYPES[0],
    [selectedId]
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    const cleanNik = nik.replace(/\D/g, "");
    if (cleanNik.length !== 16) {
      setErrorMsg("NIK wajib terdiri dari tepat 16 digit angka sesuai KTP.");
      return;
    }

    const detailLines = activeSurat.extraFields
      .map((field) => `${field.label}: ${extras[field.key]?.trim() || "-"}`)
      .join(" | ");

    addSuratRequestLog({
      suratId: activeSurat.id,
      suratCode: activeSurat.code,
      suratName: activeSurat.name,
      nama: nama.trim(),
      nik: cleanNik,
      rtrw: rtrw.trim(),
      phone: phone.trim(),
      details: detailLines,
    });

    const waText = [
      `Assalamualaikum Pelayanan ${VILLAGE_PROFILE.fullName},`,
      `Saya mengajukan permohonan *${activeSurat.name} (${activeSurat.code})*:`,
      `- Nama Lengkap: ${nama.trim()}`,
      `- NIK: ${cleanNik}`,
      `- Alamat / RT RW: ${rtrw.trim()}`,
      `- No. HP/WA: ${phone.trim()}`,
      ...activeSurat.extraFields.map(
        (field) => `- ${field.label}: ${extras[field.key]?.trim() || "-"}`
      ),
      ``,
      `Berkas foto KTP, KK, dan pengantar RT/RW siap saya kirimkan. Terima kasih.`,
    ].join("\n");

    setSubmitted(true);
    window.open(
      toWhatsAppUrl(VILLAGE_PROFILE.contact.whatsapp, waText),
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section className="py-16 md:py-24 bg-[#faf9f5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 11 Surat Selector */}
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 px-1">
            Pilih Jenis Surat ({SURAT_TYPES.length} Layanan)
          </p>
          <div className="space-y-2">
            {SURAT_TYPES.map((surat) => {
              const active = surat.id === activeSurat.id;
              return (
                <button
                  key={surat.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(surat.id);
                    setSubmitted(false);
                    setErrorMsg("");
                  }}
                  className={cn(
                    "w-full text-left rounded-2xl p-4 transition-all flex items-start justify-between gap-3",
                    active
                      ? "bg-[#0d2b24] text-white shadow-lg ring-1 ring-emerald-400/40"
                      : "bg-white text-[#0d2b24] border border-[#0d2b24]/10 hover:border-emerald-700/35"
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 font-mono text-[10.5px] font-bold",
                          active
                            ? "bg-emerald-400 text-[#04141f]"
                            : "bg-emerald-700/10 text-emerald-900"
                        )}
                      >
                        {surat.code}
                      </span>
                      <span className={cn("text-[11px]", active ? "text-slate-300" : "text-slate-500")}>
                        {surat.category}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold">{surat.name}</p>
                  </div>
                  <FileText
                    size={18}
                    weight="light"
                    className={active ? "text-amber-300 shrink-0" : "text-slate-400 shrink-0"}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Surat Form */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-6">
          <div className="rounded-3xl bg-white border border-[#0d2b24]/10 p-6 sm:p-8 shadow-[0_20px_50px_-32px_rgba(6,21,35,0.22)] space-y-6">
            <div className="pb-5 border-b border-[#0d2b24]/10 space-y-2">
              <span className="inline-flex rounded-full bg-emerald-700/10 px-3 py-1 font-mono text-xs font-bold text-emerald-900">
                {activeSurat.code} · {activeSurat.category}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#0d2b24]">
                {activeSurat.name}
              </h2>
              <p className="text-sm text-slate-600">{activeSurat.shortDesc}</p>

              <div className="mt-3 rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-4 space-y-1.5">
                <p className="text-xs font-bold text-[#0d2b24]">Syarat Berkas yang Disiapkan:</p>
                <ul className="space-y-1 text-xs text-slate-700">
                  {activeSurat.requirements.map((req) => (
                    <li key={req} className="flex items-center gap-2">
                      <CheckCircle size={14} weight="fill" className="text-emerald-700 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="srt-nama" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
                    Nama Lengkap Pemohon
                  </label>
                  <input
                    id="srt-nama"
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Sesuai KTP Elektronik"
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="srt-nik" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
                    NIK (16 Digit)
                  </label>
                  <input
                    id="srt-nik"
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    required
                    value={nik}
                    onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
                    placeholder="3604xxxxxxxxxxxx"
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 font-mono text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="srt-rtrw" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
                    Kampung &amp; RT / RW
                  </label>
                  <input
                    id="srt-rtrw"
                    type="text"
                    required
                    value={rtrw}
                    onChange={(e) => setRtrw(e.target.value)}
                    placeholder="Contoh: Kp. Cibeo RT 02 / RW 01"
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="srt-hp" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
                    No. WhatsApp Aktif
                  </label>
                  <input
                    id="srt-hp"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 font-mono text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {activeSurat.extraFields.map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={`extra-${field.key}`}
                    className="block text-xs font-semibold text-[#0d2b24] mb-1.5"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`extra-${field.key}`}
                    type="text"
                    required={field.required}
                    value={extras[field.key] || ""}
                    onChange={(e) =>
                      setExtras((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
              ))}

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800"
                >
                  {errorMsg}
                </p>
              )}

              {submitted && (
                <p
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900"
                >
                  Permohonan tercatat di sistem Desa Kampung Baru dan diteruskan ke WhatsApp
                  Pelayanan ({VILLAGE_PROFILE.contact.whatsappDisplay}).
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-800 active:scale-[0.98] transition-all"
              >
                <WhatsappLogo size={18} weight="fill" />
                <span>Ajukan &amp; Kirim via WhatsApp Desa</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
