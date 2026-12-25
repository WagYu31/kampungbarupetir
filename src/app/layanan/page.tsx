import type { Metadata } from "next";
import React, { Suspense } from "react";
import { PageIntro } from "@/components/ui/motion-primitives";
import { LayananSuratClient } from "./layanan-client";

export const metadata: Metadata = {
  title: "Layanan 11 Surat Online",
  description:
    "Pengajuan mandiri 11 jenis surat resmi Desa Kampung Baru: SKU, SKCK, Domisili, SKTM Pendidikan, SKTM BPJS, SKTM RSUD, SKTM Pengadilan, Surat Kematian, Pemakaman, Penghasilan Orang Tua, dan Beda Nama/NIK.",
};

export default function LayananPage() {
  return (
    <>
      <PageIntro
        eyebrow="Layanan Mandiri Warga"
        titleLines={["Ajukan 11 Surat Resmi", "Secara Online 24 Jam."]}
        description="Pilih jenis surat, lengkapi data pemohon, lalu kirim langsung ke WhatsApp Pelayanan Desa Kampung Baru. Permohonan tercatat otomatis di sistem kantor desa."
      />
      <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Memuat formulir surat...</div>}>
        <LayananSuratClient />
      </Suspense>
    </>
  );
}
