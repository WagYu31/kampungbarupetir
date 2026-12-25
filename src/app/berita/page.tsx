import type { Metadata } from "next";
import React, { Suspense } from "react";
import { PageIntro } from "@/components/ui/motion-primitives";
import { BeritaListClient } from "./berita-client";

export const metadata: Metadata = {
  title: "Warta & Berita Desa",
  description:
    "Kabar terbaru, pengumuman layanan, agenda Musrenbangdes, pembangunan jalan & irigasi, serta kegiatan BUMDes Abhipraya Sakti Desa Kampung Baru.",
};

export default function BeritaPage() {
  return (
    <>
      <PageIntro
        eyebrow="Informasi Resmi"
        titleLines={["Warta & Pengumuman", "Desa Kampung Baru."]}
        description="Ikuti kabar kegiatan pemerintahan, pembangunan infrastruktur, unit usaha BUMDes Abhipraya Sakti, dan pengumuman pelayanan warga."
      />
      <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Memuat warta desa...</div>}>
        <BeritaListClient />
      </Suspense>
    </>
  );
}
