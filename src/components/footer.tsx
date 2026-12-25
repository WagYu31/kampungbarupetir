import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin, Phone, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { POTENSI_DATA, VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { toWhatsAppUrl } from "@/lib/utils";

const QUICK_LINKS = [
  { href: "/profil", label: "Profil & Sejarah 1980" },
  { href: "/profil#sotk", label: "Struktur 9 Aparatur" },
  { href: "/potensi", label: "BUMDes Abhipraya Sakti" },
  { href: "/apbdes", label: "Transparansi APBDes" },
  { href: "/layanan", label: "Ajukan 11 Surat Resmi" },
  { href: "/berita", label: "Warta & Pengumuman" },
];

export function Footer() {
  const { contact, coordinates, hours } = VILLAGE_PROFILE;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}&z=16&output=embed`;
  const mapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`;

  return (
    <footer className="relative bg-pine-sovereign text-white border-t border-[#d4b06a]/25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        {/* Top Sovereign Brand Statement + Button-in-Button WA Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-14 border-b border-white/12 items-end">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white p-1.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)]">
                <Image
                  src="/images/logo-serang.png"
                  alt="Lambang Kabupaten Serang"
                  width={32}
                  height={38}
                  className="h-9 w-auto object-contain"
                />
              </div>
              <div>
                <p className="font-display text-2xl font-semibold tracking-tight text-white leading-none">
                  {VILLAGE_PROFILE.fullName}
                </p>
                <p className="text-xs text-[#b7c7c0] mt-1">
                  {VILLAGE_PROFILE.subdistrict}, {VILLAGE_PROFILE.regency},{" "}
                  {VILLAGE_PROFILE.province} {VILLAGE_PROFILE.postalCode}
                </p>
              </div>
            </div>
            <p className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-white max-w-2xl leading-[1.15]">
              {VILLAGE_PROFILE.tagline} ·{" "}
              <span className="italic text-[#f5dfb3]">
                Maju, Mandiri, Transparan &amp; Gotong Royong.
              </span>
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <a
              href={toWhatsAppUrl(
                contact.whatsapp,
                "Halo Pelayanan Desa Kampung Baru, saya ingin bertanya mengenai layanan surat."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full bg-[#c4551a] pl-5 pr-2 py-2 text-xs font-semibold text-white shadow-[0_14px_30px_-14px_rgba(196,85,26,0.75)] hover:bg-[#ad4712] active:scale-[0.98] transition-all duration-300"
            >
              <span>WA Kantor: {contact.whatsappDisplay}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/18 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <WhatsappLogo size={15} weight="fill" aria-hidden="true" />
              </span>
            </a>
            <a
              href={toWhatsAppUrl(
                POTENSI_DATA.whatsapp,
                "Halo BUMDes Abhipraya Sakti Desa Kampung Baru, saya ingin memesan produk BUMDes."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full bg-white/[0.08] ring-1 ring-white/20 pl-5 pr-2 py-2 text-xs font-semibold text-white hover:bg-white/14 active:scale-[0.98] transition-all duration-300"
            >
              <span>BUMDes: {POTENSI_DATA.whatsappDisplay}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/14 text-[#f5dfb3] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>

        {/* Middle Row: Double-Bezel Map Left + Architectural Directory Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-14">
          <div className="lg:col-span-5">
            <div className="p-1.5 rounded-[1.75rem] bg-white/[0.06] ring-1 ring-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <div className="overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-[#061814]">
                <iframe
                  title="Peta Lokasi Balai Desa Kampung Baru"
                  src={mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-52 w-full border-0"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-white/10 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#d7e2dd] font-mono text-[11px]">
                    <MapPin size={14} weight="fill" className="text-[#dd6f2c]" />
                    {coordinates.plusCode} · {coordinates.label}
                  </span>
                  <a
                    href={mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#f5dfb3] hover:underline"
                  >
                    <span>Buka Maps</span>
                    <ArrowUpRight size={13} weight="bold" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f5dfb3] mb-4">
                Navigasi
              </p>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[#d7e2dd] hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f5dfb3] mb-4">
                Jam Pelayanan
              </p>
              <ul className="space-y-3 text-xs text-[#d7e2dd]">
                {hours.map((row) => (
                  <li key={row.day} className="space-y-1">
                    <span className="block text-[#9cb0a8]">{row.day}</span>
                    <span
                      className={
                        "highlight" in row && row.highlight
                          ? "inline-block rounded-full bg-[#c4551a]/28 ring-1 ring-[#dd6f2c]/45 px-2.5 py-0.5 font-semibold text-[#f5dfb3]"
                          : "font-mono font-semibold text-white"
                      }
                    >
                      {row.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f5dfb3] mb-4">
                Alamat &amp; Kontak
              </p>
              <ul className="space-y-3 text-xs text-[#d7e2dd]">
                <li className="flex items-start gap-2 leading-relaxed">
                  <MapPin size={15} className="text-[#dd6f2c] shrink-0 mt-0.5" />
                  <span>{VILLAGE_PROFILE.address}</span>
                </li>
                <li className="flex items-center gap-2 font-mono">
                  <Phone size={14} className="text-[#dd6f2c] shrink-0" />
                  <span>{contact.whatsappDisplay}</span>
                </li>
                <li className="flex items-center gap-2 font-mono">
                  <Phone size={14} className="text-[#dd6f2c] shrink-0" />
                  <span>{contact.whatsappSecondaryDisplay}</span>
                </li>
                <li className="pt-2.5 border-t border-white/10">
                  <span className="block text-[10.5px] text-[#9cb0a8]">Kaur Keuangan</span>
                  <span className="font-mono font-semibold text-white">0831-1769-9470</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal + Subtle Admin Link */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-7 border-t border-white/12 text-xs text-[#9cb0a8]">
          <div className="flex flex-wrap items-center gap-3">
            <p>
              © 2026 {VILLAGE_PROFILE.fullName}, {VILLAGE_PROFILE.subdistrict},{" "}
              {VILLAGE_PROFILE.regency}.
            </p>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <Link href="/admin" className="hover:text-white transition-colors">
              Portal Administrator
            </Link>
          </div>
          <p className="font-mono text-[11px]">
            {VILLAGE_PROFILE.tagline} · {VILLAGE_PROFILE.motto}
          </p>
        </div>
      </div>
    </footer>
  );
}
