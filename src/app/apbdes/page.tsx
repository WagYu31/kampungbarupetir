import type { Metadata } from "next";
import React from "react";
import { PageIntro } from "@/components/ui/motion-primitives";
import { ApbdesLiveClient } from "./apbdes-live-client";

export const metadata: Metadata = {
  title: "Transparansi APBDes",
  description:
    "Keterbukaan Anggaran Pendapatan dan Belanja Desa (APBDes) Tahun 2026 serta Baliho HD Pemerintah Desa Kampung Baru, Kecamatan Petir, Kabupaten Serang.",
};

export default function ApbdesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Transparansi Keuangan"
        titleLines={["Transparansi APBDes", "Desa Kampung Baru."]}
        description="Keterbukaan postur pendapatan, belanja, pembiayaan, serta tampilan Baliho APBDes resolusi HD Pemerintah Desa Kampung Baru untuk pengawasan bersama masyarakat."
      />
      <ApbdesLiveClient />
    </>
  );
}
