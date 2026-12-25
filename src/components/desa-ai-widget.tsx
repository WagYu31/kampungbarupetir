"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PaperPlaneRight, Sparkle, WhatsappLogo, X } from "@phosphor-icons/react";
import { POTENSI_DATA, SURAT_TYPES, VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { toWhatsAppUrl } from "@/lib/utils";
import { EASE_CINEMATIC } from "@/components/ui/motion-primitives";

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
}

const QUICK_PROMPTS = [
  "Daftar 11 surat online",
  "Pesan anak bebek BUMDes",
  "Lokasi Balai Desa",
  "Sejarah Desa 1980",
];

function buildVillageReply(input: string): string {
  const q = input.toLowerCase();

  if (q.includes("bebek") || q.includes("itik") || q.includes("meri") || q.includes("bumdes") || q.includes("beras") || q.includes("minyak")) {
    return `${POTENSI_DATA.manager} mengelola peternakan bebek/itik untuk penetasan anak bebek (meri), sekaligus menjual beras lokal dan minyak goreng. Hubungi WA pemesanan ${POTENSI_DATA.whatsappDisplay} atau buka halaman /potensi.`;
  }

  if (q.includes("surat") || q.includes("sku") || q.includes("skck") || q.includes("sktm") || q.includes("domisili") || q.includes("kematian") || q.includes("pemakaman") || q.includes("penghasilan") || q.includes("beda nama")) {
    return `Desa Kampung Baru melayani ${SURAT_TYPES.length} jenis surat online: SKU, SKCK, Domisili, SKTM Pendidikan, SKTM BPJS, SKTM RSUD, SKTM Pengadilan, Surat Kematian, Surat Pemakaman, Penghasilan Orang Tua, serta Beda Nama & NIK. Ajukan langsung di menu /layanan.`;
  }

  if (q.includes("apbdes") || q.includes("anggaran") || q.includes("dana")) {
    return `Informasi transparansi APBDes 2026 & Baliho HD tersedia di menu /apbdes atau hubungi Kaur Keuangan (Muhamad Apriansyah) di WA 0831-1769-9470.`;
  }

  if (q.includes("jam") || q.includes("lokasi") || q.includes("alamat") || q.includes("balai") || q.includes("buka")) {
    return `Kantor Balai Desa Kampung Baru berada di ${VILLAGE_PROFILE.address} (Plus Code ${VILLAGE_PROFILE.coordinates.plusCode}). Buka Senin-Kamis 08:00-16:00 WIB, Jumat 08:00-11:30 & 13:30-16:00 WIB. Layanan online 24 jam via WA ${VILLAGE_PROFILE.contact.whatsappDisplay}.`;
  }

  if (q.includes("kades") || q.includes("kepala desa") || q.includes("sejarah") || q.includes("roji") || q.includes("1980")) {
    return `Desa Kampung Baru adalah pemekaran dari Desa Nagara Padang tahun 1980 dan kini dipimpin Kepala Desa Bapak ${VILLAGE_PROFILE.leader.name} (${VILLAGE_PROFILE.leader.period}, 17 tahun mengabdi). Lihat timeline 5 Kepala Desa & 9 aparatur di /profil.`;
  }

  return `Terima kasih telah menghubungi Asisten ${VILLAGE_PROFILE.name}. Silakan tanya mengenai 11 jenis surat (/layanan), BUMDes Abhipraya Sakti (/potensi), APBDes (/apbdes), atau chat langsung WA Layanan ${VILLAGE_PROFILE.contact.whatsappDisplay}.`;
}

export function DesaAiWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "bot",
      text: `Halo warga ${VILLAGE_PROFILE.name}! Ada yang bisa dibantu soal 11 jenis surat online, BUMDes Abhipraya Sakti, atau lokasi Balai Desa?`,
    },
  ]);
  const reduced = Boolean(useReducedMotion());

  if (pathname.startsWith("/admin")) {
    return null;
  }

  function sendText(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const reply = buildVillageReply(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: trimmed },
      { id: `b-${Date.now() + 1}`, role: "bot", text: reply },
    ]);
    setInput("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Asisten Digital Desa Kampung Baru"
            initial={reduced ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.26, ease: EASE_CINEMATIC }}
            className="mb-3 w-[calc(100vw-2.5rem)] max-w-sm p-1.5 rounded-[1.75rem] bg-[#0a241e]/10 ring-1 ring-[#0a241e]/15 shadow-[0_28px_70px_-22px_rgba(10,36,30,0.52)]"
          >
            <div className="overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-white">
              <div className="flex items-center justify-between bg-[#0a241e] px-4 py-3.5 text-white">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c4551a] text-white">
                    <Sparkle size={15} weight="fill" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold leading-tight">Asisten Desa Kampung Baru</p>
                    <p className="text-[11px] text-[#f5dfb3]">Panduan 11 Surat &amp; BUMDes</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup asisten desa"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#d7e2dd] hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X size={15} weight="bold" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto p-4 space-y-3 bg-[#f8f7f2]">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={
                      m.role === "user"
                        ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#0a241e] px-3.5 py-2.5 text-xs leading-relaxed text-white"
                        : "mr-auto max-w-[90%] rounded-2xl rounded-bl-sm bg-white ring-1 ring-[#0a241e]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#0a241e]"
                    }
                  >
                    {m.text}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 px-3 py-2.5 bg-white border-t border-[#0a241e]/10">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendText(prompt)}
                    className="rounded-full ring-1 ring-[#0a241e]/14 bg-[#f8f7f2] px-3 py-1 text-[11px] font-medium text-[#0a241e] hover:ring-[#c4551a] hover:text-[#c4551a] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendText(input);
                }}
                className="flex items-center gap-2 border-t border-[#0a241e]/10 bg-white p-3"
              >
                <label htmlFor="desa-ai-input" className="sr-only">
                  Tulis pertanyaan untuk asisten desa
                </label>
                <input
                  id="desa-ai-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tulis pertanyaan Anda..."
                  className="flex-1 rounded-full border border-[#0a241e]/18 bg-[#f8f7f2] px-4 py-2 text-xs text-[#0a241e] placeholder:text-[#475a53] focus:border-[#c4551a] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Kirim pesan"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c4551a] text-white hover:bg-[#ad4712] active:scale-95 transition-all"
                >
                  <PaperPlaneRight size={15} weight="fill" />
                </button>
              </form>

              <div className="bg-[#f8f7f2] px-4 py-2.5 border-t border-[#0a241e]/10 flex items-center justify-between text-[11px]">
                <span className="text-[#475a53]">Butuh petugas langsung?</span>
                <a
                  href={toWhatsAppUrl(
                    VILLAGE_PROFILE.contact.whatsapp,
                    "Halo Pelayanan Desa Kampung Baru, saya ingin bertanya melalui website resmi desa."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#c4551a] hover:underline"
                >
                  <WhatsappLogo size={13} weight="fill" />
                  <span>Chat WA</span>
                </a>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Buka Asisten Digital Desa Kampung Baru"
        className="group inline-flex items-center gap-3 rounded-full bg-[#0a241e] pl-5 pr-2 py-2 text-xs font-semibold text-white shadow-[0_20px_44px_-14px_rgba(10,36,30,0.72),inset_0_1px_0_rgba(255,255,255,0.16)] ring-1 ring-white/15 hover:bg-[#12362d] active:scale-[0.98] transition-all duration-300"
      >
        <span>Tanya Desa</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c4551a] text-white transition-transform duration-300 group-hover:scale-105">
          {open ? <X size={15} weight="bold" /> : <Sparkle size={15} weight="fill" />}
        </span>
      </button>
    </div>
  );
}
