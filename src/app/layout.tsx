import type { Metadata } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { DesaAiWidget } from "@/components/desa-ai-widget";
import { LicenseGate } from "@/components/license-gate";
import { ScrollProgressBar } from "@/components/ui/motion-primitives";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(VILLAGE_PROFILE.siteUrl),
  title: {
    default: `${VILLAGE_PROFILE.name} | ${VILLAGE_PROFILE.tagline} · ${VILLAGE_PROFILE.motto}`,
    template: `%s | ${VILLAGE_PROFILE.name}`,
  },
  description:
    "Portal resmi Pemerintah Desa Kampung Baru, Kecamatan Petir, Kabupaten Serang, Banten. Desa Kreatif yang Mandiri dan Sejahtera: 11 layanan surat online, transparansi APBDes, dan BUMDes Abhipraya Sakti.",
  keywords: [
    "Desa Kampung Baru",
    "Desa Kampung Baru Petir",
    "Kabupaten Serang",
    "Desa Kreatif",
    "BUMDes Abhipraya Sakti",
    "Peternakan Bebek Meri Petir",
    "Layanan Surat Desa Kampung Baru",
  ],
  openGraph: {
    title: `${VILLAGE_PROFILE.fullName} | ${VILLAGE_PROFILE.motto}`,
    description:
      "Portal digitalisasi layanan 11 surat warga, transparansi APBDes, dan unit usaha peternakan bebek & pangan BUMDes Abhipraya Sakti Desa Kampung Baru.",
    url: VILLAGE_PROFILE.siteUrl,
    siteName: VILLAGE_PROFILE.fullName,
    images: [
      {
        url: "/images/hero-kpbaru.jpg",
        width: 1408,
        height: 768,
        alt: "Panorama Desa Kampung Baru Kecamatan Petir Kabupaten Serang",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#f8f7f2] text-[#0a241e] selection:bg-[#c4551a] selection:text-white">
        <div aria-hidden="true" className="luxury-grain" />
        <ScrollProgressBar />
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
        <DesaAiWidget />
        <LicenseGate />
      </body>
    </html>
  );
}
