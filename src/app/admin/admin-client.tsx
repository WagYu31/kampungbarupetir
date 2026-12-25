"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowCounterClockwise,
  ArrowSquareOut,
  ChartPieSlice,
  CheckCircle,
  Database,
  DownloadSimple,
  FileText,
  LockSimple,
  Newspaper,
  SignOut,
  Storefront,
  Trash,
  UploadSimple,
  UsersThree,
  WhatsappLogo,
} from "@phosphor-icons/react";
import {
  compressImageToDataUrl,
  computeApbdesBalance,
  getDefaultCmsState,
  mutateAdminCms,
  refreshCmsFromServer,
  useKpBaruCms,
  type SuratRequestLog,
} from "@/lib/kpbaru-store";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { cn, formatPhoneDisplay, formatRupiah, toWhatsAppUrl } from "@/lib/utils";
import {
  DEFAULT_LICENSE_EXPIRES_AT,
  getLicenseStatus,
  LICENSE_SUPPORT_WA,
  LICENSE_SUPPORT_WA_DISPLAY,
  type LicenseStatus,
} from "@/lib/license";
import { NewsroomPanel } from "./newsroom-panel";
import { SotkPanel } from "./sotk-panel";

type AdminTab = "surat" | "berita" | "sotk" | "apbdes" | "profil";

export function AdminPortalClient() {
  const cms = useKpBaruCms();

  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);
  const [storageMode, setStorageMode] = useState<"neon" | "local">("local");
  const [passwordConfigured, setPasswordConfigured] = useState(false);

  const [username, setUsername] = useState("rahmatullah");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminTab>("berita");
  const [toast, setToast] = useState("");
  const [license, setLicense] = useState<LicenseStatus>(() =>
    getLicenseStatus(Date.now(), DEFAULT_LICENSE_EXPIRES_AT, false)
  );

  const [apbDraft, setApbDraft] = useState<{
    year: number;
    pendapatan: number;
    belanja: number;
    penerimaanPembiayaan: number;
    pengeluaranPembiayaan: number;
  } | null>(null);
  const [balihoUploading, setBalihoUploading] = useState(false);
  const [balihoError, setBalihoError] = useState("");
  const [balihoDrag, setBalihoDrag] = useState(false);
  const [balihoUrlInput, setBalihoUrlInput] = useState("");
  const [profDraft, setProfDraft] = useState<typeof cms.profile | null>(null);
  const [potDraft, setPotDraft] = useState<typeof cms.potensi | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean; storageMode?: "neon" | "local"; passwordConfigured?: boolean }) => {
        if (!active) return;
        setIsAuthed(Boolean(data.authenticated));
        setStorageMode(data.storageMode === "neon" ? "neon" : "local");
        setPasswordConfigured(Boolean(data.passwordConfigured));
        if (data.authenticated) {
          refreshCmsFromServer();
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    fetch("/api/license", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: LicenseStatus | null) => {
        if (active && data && typeof data.locked === "boolean") {
          setLicense(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const currentApb = apbDraft ?? cms.apbdes;
  const currentProfile = profDraft ?? cms.profile;
  const currentPotensi = potDraft ?? cms.potensi;
  const balance = computeApbdesBalance({ ...cms.apbdes, ...currentApb });

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? "" : prev));
    }, 3200);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; storageMode?: "neon" | "local" };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Login gagal.");
        return;
      }
      setIsAuthed(true);
      if (data.storageMode) setStorageMode(data.storageMode);
      setPassword("");
      await refreshCmsFromServer();
      notify("Berhasil masuk ke Portal Administrator Desa Kampung Baru.");
    } catch {
      setLoginError("Gagal terhubung ke server autentikasi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    setIsAuthed(false);
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(cms, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "backup-website-desa-kampung-baru.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("File backup JSON berhasil diunduh.");
  }

  async function handleResetDefault() {
    if (!window.confirm("Kembalikan seluruh data website ke data awal Desa Kampung Baru?")) return;
    const res = await mutateAdminCms({ action: "reset_defaults" }, () => getDefaultCmsState());
    if (res.ok) {
      setApbDraft(null);
      setProfDraft(null);
      setPotDraft(null);
      notify("Seluruh data berhasil dikembalikan ke bawaan awal.");
    } else {
      notify(res.error || "Gagal mereset data.");
    }
  }

  // --- APBDES & BALIHO HANDLERS ---
  async function processBalihoFile(file: File) {
    setBalihoError("");
    setBalihoUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 1600, 1_100_000);
      const nextApb = { ...cms.apbdes, balihoImage: dataUrl };
      const res = await mutateAdminCms({ action: "save_apbdes", apbdes: nextApb }, (prev) => ({
        ...prev,
        apbdes: nextApb,
      }));
      if (res.ok) {
        const kb = Math.round(((dataUrl.split(",")[1] || "").length * 0.75) / 1024);
        notify(`Baliho APBDes (${kb} KB) berhasil ditayangkan di /apbdes.`);
      } else {
        const msg = res.error || "Gagal menyimpan baliho ke Neon.";
        setBalihoError(msg);
        notify(msg);
      }
    } catch {
      const isHeic = /\.heic$|\.heif$/i.test(file.name);
      const isPdf = /\.pdf$/i.test(file.name);
      const msg = isPdf
        ? "Format PDF belum didukung untuk baliho. Export/simpan baliho ke JPG atau PNG terlebih dahulu."
        : isHeic
        ? "Format HEIC/HEIF belum didukung browser ini. Ubah ke JPG atau PNG terlebih dahulu."
        : "Gagal membaca gambar baliho. Pastikan file berformat JPG, PNG, atau WebP.";
      setBalihoError(msg);
      notify(msg);
    } finally {
      setBalihoUploading(false);
    }
  }

  async function handleSaveBalihoUrl() {
    const url = balihoUrlInput.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      setBalihoError("Masukkan URL gambar yang diawali https://");
      return;
    }
    setBalihoError("");
    setBalihoUploading(true);
    try {
      const nextApb = { ...cms.apbdes, balihoImage: url };
      const res = await mutateAdminCms({ action: "save_apbdes", apbdes: nextApb }, (prev) => ({
        ...prev,
        apbdes: nextApb,
      }));
      if (res.ok) {
        setBalihoUrlInput("");
        notify("URL Baliho APBDes berhasil ditayangkan di /apbdes.");
      } else {
        setBalihoError(res.error || "Gagal menyimpan URL baliho.");
      }
    } finally {
      setBalihoUploading(false);
    }
  }

  async function handleRemoveBaliho() {
    if (!window.confirm("Hapus gambar baliho APBDes dari halaman publik?")) return;
    const nextApb = { ...cms.apbdes, balihoImage: undefined };
    const res = await mutateAdminCms({ action: "save_apbdes", apbdes: nextApb }, (prev) => ({
      ...prev,
      apbdes: nextApb,
    }));
    notify(res.ok ? "Gambar baliho dihapus." : res.error || "Gagal menghapus baliho.");
  }

  async function handleSaveApbdes(e: React.FormEvent) {
    e.preventDefault();
    const nextApb = {
      ...cms.apbdes,
      year: Number(currentApb.year) || 2026,
      pendapatan: Math.max(0, Number(currentApb.pendapatan) || 0),
      belanja: Math.max(0, Number(currentApb.belanja) || 0),
      penerimaanPembiayaan: Math.max(0, Number(currentApb.penerimaanPembiayaan) || 0),
      pengeluaranPembiayaan: Math.max(0, Number(currentApb.pengeluaranPembiayaan) || 0),
    };
    const res = await mutateAdminCms({ action: "save_apbdes", apbdes: nextApb }, (prev) => ({
      ...prev,
      apbdes: nextApb,
    }));
    if (res.ok) {
      setApbDraft(null);
      notify("Angka APBDes berhasil disimpan dan tampil di halaman publik.");
    } else {
      notify(res.error || "Gagal menyimpan APBDes.");
    }
  }

  async function handleSaveProfilePotensi(e: React.FormEvent) {
    e.preventDefault();
    const cleanWa = currentPotensi.whatsapp.replace(/\D/g, "") || cms.potensi.whatsapp;
    const nextPotensi = {
      ...currentPotensi,
      whatsapp: cleanWa,
      whatsappDisplay: formatPhoneDisplay(cleanWa),
    };
    const nextProfile = { ...currentProfile };
    const res = await mutateAdminCms(
      { action: "save_profile_potensi", profile: nextProfile, potensi: nextPotensi },
      (prev) => ({ ...prev, profile: nextProfile, potensi: nextPotensi })
    );
    if (res.ok) {
      setProfDraft(null);
      setPotDraft(null);
      notify("Data Profil dan BUMDes Abhipraya Sakti berhasil diperbarui.");
    } else {
      notify(res.error || "Gagal menyimpan perubahan.");
    }
  }

  async function handleSuratStatus(id: string, status: SuratRequestLog["status"]) {
    const res = await mutateAdminCms({ action: "update_surat_status", id, status }, (prev) => ({
      ...prev,
      suratLogs: prev.suratLogs.map((row) => (row.id === id ? { ...row, status } : row)),
    }));
    notify(res.ok ? `Status permohonan diubah ke ${status}.` : res.error || "Gagal ubah status.");
  }

  async function handleDeleteSurat(id: string) {
    const res = await mutateAdminCms({ action: "delete_surat", id }, (prev) => ({
      ...prev,
      suratLogs: prev.suratLogs.filter((row) => row.id !== id),
    }));
    notify(res.ok ? "Riwayat permohonan dihapus." : res.error || "Gagal menghapus riwayat.");
  }

  if (authLoading) {
    return (
      <section className="min-h-[100dvh] bg-[#0d2b24] flex items-center justify-center text-slate-300 text-sm">
        Memeriksa sesi operator...
      </section>
    );
  }

  if (!isAuthed) {
    return (
      <section className="min-h-[100dvh] bg-[#0a241e] bg-pine-sovereign flex items-center justify-center px-4 pt-24 pb-16">
        <div className="w-full max-w-md p-1.5 rounded-[2rem] bg-white/[0.08] ring-1 ring-white/15 shadow-2xl">
          <div className="rounded-[calc(2rem-0.375rem)] bg-white p-7 sm:p-8 text-[#0d2b24]">
            <div className="flex items-center gap-3 pb-5 border-b border-[#0d2b24]/10">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d2b24] p-1.5">
                <Image
                  src="/images/logo-serang.png"
                  alt="Lambang Kabupaten Serang"
                  width={30}
                  height={36}
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">Portal Administrator</h1>
                <p className="text-xs text-slate-600">{VILLAGE_PROFILE.fullName}</p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="adm-user" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
                  Username Operator
                </label>
                <input
                  id="adm-user"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <div>
                <label htmlFor="adm-pass" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
                  Kata Sandi
                </label>
                <input
                  id="adm-pass"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi operator"
                  className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] placeholder:text-slate-500 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              {loginError && (
                <p role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0d2b24] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 active:scale-[0.98] transition-all"
              >
                <LockSimple size={16} weight="bold" />
                <span>{submitting ? "Memverifikasi..." : "Masuk Dashboard"}</span>
              </button>
            </form>

            <div className="mt-5 rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/10 p-3.5 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-[#0d2b24] flex items-center gap-1.5">
                <Database size={14} weight="fill" className={storageMode === "neon" ? "text-emerald-700" : "text-amber-600"} />
                <span>
                  {storageMode === "neon"
                    ? "Database Neon Postgres Terhubung"
                    : "Mode Lokal (DATABASE_URL belum diatur)"}
                </span>
              </p>
              <p>
                {passwordConfigured
                  ? "Gunakan kredensial ADMIN_USERNAME & ADMIN_PASSWORD yang dikonfigurasi di server."
                  : "Atur ADMIN_PASSWORD di .env.local / Vercel Environment Variables untuk produksi."}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const totalViews = cms.news.reduce((sum, n) => sum + (n.views || 0), 0);
  const liveMode = cms.storageMode === "neon" || storageMode === "neon";

  return (
    <div className="min-h-screen bg-[#faf9f5] pt-24 pb-20">
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-full bg-[#0d2b24] px-5 py-3 text-xs font-semibold text-white shadow-xl ring-1 ring-emerald-400/30"
        >
          <CheckCircle size={16} weight="fill" className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-3xl bg-[#0d2b24] p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold",
                  liveMode
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                    : "bg-amber-400/15 text-amber-200 border border-amber-300/30"
                )}
              >
                <Database size={13} weight="fill" />
                <span>
                  {liveMode
                    ? "Terhubung ke Neon Postgres (Live)"
                    : "Mode Lokal Browser (Tambahkan DATABASE_URL Neon)"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-semibold text-slate-200">
                <LockSimple size={12} weight="fill" className="text-amber-300" />
                <span>Aktif s/d {license.expiresAtFormatted}</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Dashboard Admin {VILLAGE_PROFILE.name}
            </h1>
            <p className="text-xs text-slate-300">
              Operator PIC: {VILLAGE_PROFILE.contact.picName} ({VILLAGE_PROFILE.contact.picPhoneDisplay})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <ArrowSquareOut size={15} weight="light" />
              <span>Lihat Web</span>
            </Link>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <DownloadSimple size={15} weight="light" />
              <span>Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/25 transition-colors"
            >
              <ArrowCounterClockwise size={15} weight="light" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 border border-red-400/35 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/30 transition-colors"
            >
              <SignOut size={15} weight="light" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* H-30 Renewal Warning Banner */}
        {license.warningSoon && (
          <div className="rounded-3xl border border-amber-400/60 bg-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-amber-950">
                Pengingat Masa Aktif Website (Sisa {license.daysLeft} Hari)
              </p>
              <p className="text-xs text-amber-900">
                Layanan domain &amp; server tahunan berakhir pada{" "}
                <strong>{license.expiresAtFormatted}</strong>. Lakukan perpanjangan sebelum tanggal
                tersebut agar website tidak terkunci otomatis.
              </p>
            </div>
            <a
              href={toWhatsAppUrl(
                LICENSE_SUPPORT_WA,
                `Halo Tim Pengembang, saya dari ${VILLAGE_PROFILE.fullName} ingin memperpanjang layanan tahunan website sebelum berakhir pada ${license.expiresAtFormatted}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 shrink-0"
            >
              <WhatsappLogo size={15} weight="fill" />
              <span>Perpanjang ({LICENSE_SUPPORT_WA_DISPLAY})</span>
            </a>
          </div>
        )}

        {/* 4 Summary KPI Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5">
            <p className="text-xs font-medium text-slate-500">Permohonan Surat</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-[#0d2b24] tabular-nums">
              {cms.suratLogs.length}
            </p>
            <p className="mt-1 text-[11.5px] text-emerald-800">Tercatat otomatis dari /layanan</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5">
            <p className="text-xs font-medium text-slate-500">Warta &amp; Pembaca</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-[#0d2b24] tabular-nums">
              {cms.news.filter((n) => n.status !== "draft").length}{" "}
              <span className="text-sm font-normal text-slate-500">terbit</span>
            </p>
            <p className="mt-1 text-[11.5px] text-slate-600">
              {totalViews} pembaca
              {cms.news.some((n) => n.status === "draft")
                ? ` · ${cms.news.filter((n) => n.status === "draft").length} draft`
                : ""}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5">
            <p className="text-xs font-medium text-slate-500">Aparatur SOTK</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-[#0d2b24] tabular-nums">
              {cms.officials.length}
            </p>
            <p className="mt-1 text-[11.5px] text-slate-600">
              {cms.officials.filter((o) => o.photo).length} sudah ada foto
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5">
            <p className="text-xs font-medium text-slate-500">APBDes {cms.apbdes.year}</p>
            <p className="mt-1.5 font-mono text-xl font-bold text-emerald-800 tabular-nums">
              {balance.hasData ? formatRupiah(balance.silpa) : "Belum diinput"}
            </p>
            <p className="mt-1 text-[11.5px] text-slate-600">
              {balance.hasData
                ? balance.silpa === 0
                  ? "Berimbang"
                  : "Selisih anggaran"
                : "Siap diisi di tab APBDes"}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "surat", label: "Layanan Surat", Icon: FileText },
              { id: "berita", label: "Warta & Berita", Icon: Newspaper },
              { id: "sotk", label: "Aparatur SOTK", Icon: UsersThree },
              { id: "apbdes", label: "APBDes & Baliho", Icon: ChartPieSlice },
              { id: "profil", label: "Profil & BUMDes", Icon: Storefront },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-[#0d2b24] text-white"
                    : "border border-[#0d2b24]/12 bg-white text-slate-700 hover:border-emerald-700/40"
                )}
              >
                <item.Icon size={15} weight={active ? "fill" : "light"} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LAYANAN SURAT MASUK */}
        {tab === "surat" && (
          <div className="rounded-3xl bg-white border border-[#0d2b24]/10 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0d2b24]">Riwayat Permohonan 11 Surat Warga</h2>
                <p className="text-xs text-slate-500">
                  Setiap pengajuan dari halaman /layanan otomatis masuk dan tersimpan aman.
                </p>
              </div>
              <Link
                href="/layanan"
                className="rounded-full border border-[#0d2b24]/15 bg-[#faf9f5] px-4 py-2 text-xs font-semibold text-[#0d2b24] hover:bg-emerald-50"
              >
                Buka Form /layanan
              </Link>
            </div>

            {cms.suratLogs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#0d2b24]/20 bg-[#faf9f5] p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-[#0d2b24]">Belum ada pengajuan surat masuk</p>
                <p className="text-xs text-slate-600">
                  Coba ajukan 1 contoh surat di halaman <strong>/layanan</strong> untuk melihat data masuk secara otomatis.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cms.suratLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-[#0d2b24]/10 bg-[#faf9f5] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-emerald-700/12 px-2 py-0.5 font-mono font-bold text-emerald-900">
                          {log.suratCode}
                        </span>
                        <span className="font-bold text-sm text-[#0d2b24]">{log.suratName}</span>
                        <span className="text-slate-500">· {log.createdAt}</span>
                      </div>
                      <p className="text-slate-700">
                        <strong>{log.nama}</strong> (NIK: <span className="font-mono">{log.nik}</span>) ·{" "}
                        {log.rtrw}
                      </p>
                      {log.details && <p className="text-slate-600">{log.details}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        aria-label={`Ubah status ${log.id}`}
                        value={log.status}
                        onChange={(e) =>
                          handleSuratStatus(log.id, e.target.value as SuratRequestLog["status"])
                        }
                        className="rounded-full border border-[#0d2b24]/18 bg-white px-3 py-1.5 text-xs font-semibold text-[#0d2b24]"
                      >
                        <option value="Menunggu">Menunggu</option>
                        <option value="Diproses">Diproses</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                      <a
                        href={toWhatsAppUrl(
                          log.phone,
                          `Halo ${log.nama}, permohonan ${log.suratName} (${log.id}) di Desa Kampung Baru saat ini berstatus: ${log.status}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <WhatsappLogo size={14} weight="fill" />
                        <span>Hubungi</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteSurat(log.id)}
                        aria-label="Hapus riwayat"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 hover:bg-red-50"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: STUDIO REDAKSI WARTA & BERITA */}
        {tab === "berita" && <NewsroomPanel news={cms.news} notify={notify} />}

        {/* TAB 3: STUDIO APARATUR SOTK */}
        {tab === "sotk" && <SotkPanel officials={cms.officials} notify={notify} />}

        {/* TAB 4: APBDES & UPLOAD BALIHO */}
        {tab === "apbdes" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveApbdes}
              className="lg:col-span-6 rounded-3xl bg-white border border-[#0d2b24]/10 p-6 sm:p-7 space-y-4"
            >
              <h2 className="text-base font-bold text-[#0d2b24]">Edit Angka APBDes {currentApb.year}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="a-year" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                    Tahun Anggaran
                  </label>
                  <input
                    id="a-year"
                    type="number"
                    value={currentApb.year}
                    onChange={(e) => setApbDraft({ ...currentApb, year: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 font-mono text-sm text-[#0d2b24]"
                  />
                </div>
                <div>
                  <label htmlFor="a-pend" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                    Total Pendapatan (Rp)
                  </label>
                  <input
                    id="a-pend"
                    type="number"
                    value={currentApb.pendapatan}
                    onChange={(e) =>
                      setApbDraft({ ...currentApb, pendapatan: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 font-mono text-sm text-[#0d2b24]"
                  />
                </div>
                <div>
                  <label htmlFor="a-bel" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                    Total Belanja (Rp)
                  </label>
                  <input
                    id="a-bel"
                    type="number"
                    value={currentApb.belanja}
                    onChange={(e) =>
                      setApbDraft({ ...currentApb, belanja: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 font-mono text-sm text-[#0d2b24]"
                  />
                </div>
                <div>
                  <label htmlFor="a-pin" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                    Penerimaan Pembiayaan (Rp)
                  </label>
                  <input
                    id="a-pin"
                    type="number"
                    value={currentApb.penerimaanPembiayaan}
                    onChange={(e) =>
                      setApbDraft({
                        ...currentApb,
                        penerimaanPembiayaan: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 font-mono text-sm text-[#0d2b24]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="a-pout" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                    Pengeluaran Pembiayaan (Rp)
                  </label>
                  <input
                    id="a-pout"
                    type="number"
                    value={currentApb.pengeluaranPembiayaan}
                    onChange={(e) =>
                      setApbDraft({
                        ...currentApb,
                        pengeluaranPembiayaan: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 font-mono text-sm text-[#0d2b24]"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/10 p-4 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Sumber Dana</span>
                  <span className="font-mono font-bold text-[#0d2b24]">
                    {formatRupiah(balance.totalSumberDana)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Penggunaan</span>
                  <span className="font-mono font-bold text-[#0d2b24]">
                    {formatRupiah(balance.totalPenggunaan)}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-[#0d2b24]/10">
                  <span className="font-semibold text-emerald-800">Neraca / SiLPA</span>
                  <span className="font-mono font-bold text-emerald-800">
                    {formatRupiah(balance.silpa)} {balance.hasData && balance.silpa === 0 ? "(Berimbang)" : ""}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Simpan Angka APBDes
              </button>
            </form>

            <div className="lg:col-span-6 rounded-3xl bg-white border border-[#0d2b24]/10 p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#0d2b24]">
                  <UploadSimple size={20} weight="bold" className="text-emerald-700" />
                  <h2 className="text-base font-bold">Upload Gambar Baliho APBDes HD</h2>
                </div>
                <Link
                  href="/apbdes"
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                >
                  <span>Buka /apbdes</span>
                  <ArrowSquareOut size={13} />
                </Link>
              </div>
              <p className="text-xs text-slate-600">
                Gambar baliho otomatis dikompresi ke resolusi tajam (maks. 1600px) dan langsung
                tayang di halaman publik <strong>/apbdes</strong>.
              </p>

              <input
                id="apb-baliho-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.currentTarget.value = "";
                  if (f) processBalihoFile(f);
                }}
              />
              <label
                htmlFor="apb-baliho-file"
                onDragOver={(e) => {
                  e.preventDefault();
                  setBalihoDrag(true);
                }}
                onDragLeave={() => setBalihoDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setBalihoDrag(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) processBalihoFile(f);
                }}
                className={cn(
                  "block cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
                  balihoDrag
                    ? "border-emerald-600 bg-emerald-50"
                    : "border-[#0d2b24]/18 bg-[#faf9f5] hover:border-emerald-700/50 hover:bg-emerald-50/40"
                )}
              >
                <UploadSimple size={28} weight="light" className="mx-auto text-emerald-700" />
                <p className="mt-2 text-xs font-bold text-[#0d2b24]">
                  {balihoUploading
                    ? "Mengompresi & menyimpan baliho ke Neon..."
                    : cms.apbdes.balihoImage
                    ? "Klik atau seret gambar baru untuk mengganti Baliho APBDes"
                    : "Klik untuk pilih gambar Baliho APBDes atau seret ke sini"}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Format JPG, PNG, atau WebP (bukan PDF/HEIC)
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0d2b24] px-4 py-1.5 text-[11px] font-semibold text-white">
                  <UploadSimple size={13} weight="bold" />
                  <span>{cms.apbdes.balihoImage ? "Ganti Gambar Baliho" : "Pilih Gambar Baliho"}</span>
                </span>
              </label>

              <div className="flex gap-2">
                <input
                  type="url"
                  value={balihoUrlInput}
                  onChange={(e) => setBalihoUrlInput(e.target.value)}
                  placeholder="Atau tempel URL gambar baliho https://..."
                  className="flex-1 rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  disabled={balihoUploading || !balihoUrlInput.trim()}
                  onClick={handleSaveBalihoUrl}
                  className="rounded-xl bg-[#0d2b24] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 shrink-0"
                >
                  Pakai URL
                </button>
              </div>

              {balihoError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {balihoError}
                </p>
              )}

              {cms.apbdes.balihoImage ? (
                <div className="space-y-3 pt-2 border-t border-[#0d2b24]/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cms.apbdes.balihoImage}
                    alt="Preview Baliho APBDes Desa Kampung Baru"
                    className="w-full max-h-72 object-contain rounded-2xl border border-[#0d2b24]/10 bg-[#faf9f5]"
                  />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-emerald-800 flex items-center gap-1">
                      <CheckCircle size={14} weight="fill" />
                      <span>Aktif tayang di /apbdes</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveBaliho}
                      className="font-semibold text-red-700 hover:underline"
                    >
                      Hapus Gambar Baliho
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#0d2b24]/15 bg-[#faf9f5] p-5 text-center text-xs text-slate-500">
                  Belum ada gambar baliho yang diunggah.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: PROFIL & BUMDES ABHIPRAYA SAKTI */}
        {tab === "profil" && (
          <form
            onSubmit={handleSaveProfilePotensi}
            className="rounded-3xl bg-white border border-[#0d2b24]/10 p-6 sm:p-8 space-y-6"
          >
            <h2 className="text-base font-bold text-[#0d2b24]">
              Edit Statistik Desa &amp; BUMDes Abhipraya Sakti
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(
                [
                  { key: "population", label: "Total Penduduk", step: "1" },
                  { key: "households", label: "Jumlah KK", step: "1" },
                  { key: "male", label: "Laki-laki", step: "1" },
                  { key: "female", label: "Perempuan", step: "1" },
                  { key: "areaHa", label: "Luas Wilayah (Ha)", step: "0.01" },
                  { key: "rt", label: "Jumlah RT", step: "1" },
                  { key: "rw", label: "Jumlah RW", step: "1" },
                ] as const
              ).map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={`p-${field.key}`}
                    className="block text-xs font-semibold text-[#0d2b24] mb-1"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`p-${field.key}`}
                    type="number"
                    step={field.step}
                    value={currentProfile[field.key]}
                    onChange={(e) =>
                      setProfDraft({
                        ...currentProfile,
                        [field.key]: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 font-mono text-sm text-[#0d2b24]"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#0d2b24]/10">
              <div>
                <label htmlFor="pot-title" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                  Judul Potensi Utama
                </label>
                <input
                  id="pot-title"
                  type="text"
                  value={currentPotensi.mainTitle}
                  onChange={(e) =>
                    setPotDraft({ ...currentPotensi, mainTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 text-sm text-[#0d2b24]"
                />
              </div>
              <div>
                <label htmlFor="pot-wa" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                  No. WhatsApp Pemesanan BUMDes
                </label>
                <input
                  id="pot-wa"
                  type="tel"
                  value={currentPotensi.whatsapp}
                  onChange={(e) =>
                    setPotDraft({ ...currentPotensi, whatsapp: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 font-mono text-sm text-[#0d2b24]"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="pot-desc" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                  Deskripsi Potensi Unggulan
                </label>
                <textarea
                  id="pot-desc"
                  rows={3}
                  value={currentPotensi.description}
                  onChange={(e) =>
                    setPotDraft({ ...currentPotensi, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 text-sm text-[#0d2b24]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Simpan Perubahan Profil &amp; BUMDes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
