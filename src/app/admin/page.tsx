import type { Metadata } from "next";
import React from "react";
import { AdminPortalClient } from "./admin-client";

export const metadata: Metadata = {
  title: "Portal Administrator",
  description:
    "Dashboard pengelolaan berita, 9 aparatur SOTK, transparansi APBDes & baliho HD, serta permohonan 11 surat warga Pemerintah Desa Kampung Baru.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminPortalClient />;
}
