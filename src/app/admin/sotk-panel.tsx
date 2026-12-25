"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Camera,
  CheckCircle,
  CloudArrowUp,
  Copy,
  DownloadSimple,
  Eye,
  EyeSlash,
  GraduationCap,
  IdentificationCard,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  SquaresFour,
  Trash,
  TreeStructure,
  UsersThree,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import {
  compressImageToDataUrl,
  mutateAdminCms,
  type ManagedOfficial,
} from "@/lib/kpbaru-store";
import { cn, formatPhoneDisplay, toWhatsAppUrl } from "@/lib/utils";

type Tier = ManagedOfficial["tier"];
type OfficialStatus = NonNullable<ManagedOfficial["status"]>;

const TIER_META: Record<
  Tier,
  { label: string; short: string; badge: string; darkCard: boolean }
> = {
  pimpinan: {
    label: "Pimpinan (Kepala Desa)",
    short: "Pimpinan",
    badge: "bg-amber-400/20 text-amber-900 border-amber-500/35",
    darkCard: true,
  },
  bpd: {
    label: "Badan Permusyawaratan Desa (BPD)",
    short: "BPD",
    badge: "bg-indigo-500/12 text-indigo-900 border-indigo-500/25",
    darkCard: true,
  },
  sekretariat: {
    label: "Sekretariat Desa",
    short: "Sekretariat",
    badge: "bg-emerald-700/12 text-emerald-900 border-emerald-700/25",
    darkCard: false,
  },
  kaur: {
    label: "Kepala Urusan (Kaur)",
    short: "Kaur",
    badge: "bg-teal-700/12 text-teal-900 border-teal-700/25",
    darkCard: false,
  },
  kasi: {
    label: "Kepala Seksi (Kasi)",
    short: "Kasi",
    badge: "bg-sky-700/12 text-sky-900 border-sky-700/25",
    darkCard: false,
  },
  kadus: {
    label: "Kepala Dusun (Kadus)",
    short: "Kadus",
    badge: "bg-orange-600/12 text-orange-900 border-orange-600/25",
    darkCard: false,
  },
};

const TIER_LIST: Tier[] = ["pimpinan", "bpd", "sekretariat", "kaur", "kasi", "kadus"];

const STATUS_BADGE: Record<OfficialStatus, string> = {
  Aktif: "bg-emerald-600/12 text-emerald-900 border-emerald-600/25",
  "Plt.": "bg-amber-500/15 text-amber-900 border-amber-500/30",
  Cuti: "bg-sky-500/12 text-sky-900 border-sky-500/25",
  Nonaktif: "bg-slate-400/20 text-slate-700 border-slate-400/35",
};

const ROLE_TEMPLATES: {
  role: string;
  tier: Tier;
  workArea: string;
  duties: string;
}[] = [
  {
    role: "Kepala Dusun I",
    tier: "kadus",
    workArea: "Wilayah Dusun I Desa Kampung Baru",
    duties:
      "Membina ketenteraman, pelaksanaan pembangunan, dan koordinasi ketua RT/RW di wilayah Dusun I Desa Kampung Baru.",
  },
  {
    role: "Kepala Dusun II",
    tier: "kadus",
    workArea: "Wilayah Dusun II Desa Kampung Baru",
    duties:
      "Membina ketenteraman, pelaksanaan pembangunan, dan koordinasi ketua RT/RW di wilayah Dusun II Desa Kampung Baru.",
  },
  {
    role: "Staf Operator Desa",
    tier: "sekretariat",
    workArea: "Sekretariat & Sistem Digitalisasi Desa",
    duties:
      "Membantu pengelolaan sistem informasi desa, layanan digital warga, dan publikasi dokumentasi kegiatan desa.",
  },
  {
    role: "Pengurus BUMDes Abhipraya",
    tier: "kasi",
    workArea: "Unit Usaha BUMDes Abhipraya Sakti",
    duties:
      "Mengelola peternakan bebek/itik penetasan meri serta layanan perdagangan beras dan minyak goreng warga.",
  },
];

const EDUCATION_PRESETS = ["SMA / SMK", "D3", "S1", "S2"];

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(H\.|Hj\.|Drs\.|Ir\.)\s*/i, "")
    .replace(/,.*$/, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function estimateKb(src?: string): number | null {
  if (!src || !src.startsWith("data:")) return null;
  const b64 = src.split(",")[1] || "";
  return Math.round((b64.length * 0.75) / 1024);
}

export function SotkPanel({
  officials,
  notify,
}: {
  officials: ManagedOfficial[];
  notify: (msg: string) => void;
}) {
  const [viewMode, setViewMode] = useState<"grid" | "chart">("grid");
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<"Semua" | Tier>("Semua");
  const [onlyMissingPhoto, setOnlyMissingPhoto] = useState(false);

  const [composerOpen, setComposerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tier, setTier] = useState<Tier>("kasi");
  const [status, setStatus] = useState<OfficialStatus>("Aktif");
  const [period, setPeriod] = useState("");
  const [nipd, setNipd] = useState("");
  const [education, setEducation] = useState("");
  const [workArea, setWorkArea] = useState("");
  const [duties, setDuties] = useState("");
  const [showPhonePublic, setShowPhonePublic] = useState(true);
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [photoUrlInput, setPhotoUrlInput] = useState("");

  useEffect(() => {
    if (!composerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setComposerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [composerOpen]);

  const activeCount = officials.filter((o) => (o.status || "Aktif") !== "Nonaktif").length;
  const withPhotoCount = officials.filter((o) => Boolean(o.photo)).length;
  const missingPhotoCount = officials.length - withPhotoCount;
  const photoKb = estimateKb(photo);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return officials.filter((person) => {
      const okTier = tierFilter === "Semua" || person.tier === tierFilter;
      const okPhoto = !onlyMissingPhoto || !person.photo;
      const okQuery =
        !q ||
        person.name.toLowerCase().includes(q) ||
        person.role.toLowerCase().includes(q) ||
        (person.workArea || "").toLowerCase().includes(q) ||
        (person.nipd || "").includes(q) ||
        person.phone.includes(q);
      return okTier && okPhoto && okQuery;
    });
  }, [officials, search, tierFilter, onlyMissingPhoto]);

  const isFiltering = Boolean(search.trim()) || tierFilter !== "Semua" || onlyMissingPhoto;

  async function persistOfficials(nextOfficials: ManagedOfficial[], successMsg: string) {
    const res = await mutateAdminCms(
      { action: "save_officials", officials: nextOfficials },
      (prev) => ({ ...prev, officials: nextOfficials })
    );
    notify(res.ok ? successMsg : res.error || "Gagal menyimpan data aparatur.");
    return res.ok;
  }

  function openNewModal() {
    setEditingId(null);
    setRole("");
    setName("");
    setPhone("");
    setTier("kadus");
    setStatus("Aktif");
    setPeriod("");
    setNipd("");
    setEducation("");
    setWorkArea("");
    setDuties("");
    setShowPhonePublic(true);
    setPhoto(undefined);
    setPhotoUrlInput("");
    setPhotoError("");
    setComposerOpen(true);
  }

  function openEditModal(person: ManagedOfficial) {
    setEditingId(person.id);
    setRole(person.role);
    setName(person.name);
    setPhone(person.phone);
    setTier(person.tier);
    setStatus(person.status || "Aktif");
    setPeriod(person.period || "");
    setNipd(person.nipd || "");
    setEducation(person.education || "");
    setWorkArea(person.workArea || "");
    setDuties(person.duties || "");
    setShowPhonePublic(person.showPhonePublic !== false);
    setPhoto(person.photo);
    setPhotoUrlInput(person.photo?.startsWith("http") ? person.photo : "");
    setPhotoError("");
    setComposerOpen(true);
  }

  async function processPortraitFile(file: File) {
    setPhotoError("");
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 520);
      setPhoto(dataUrl);
      setPhotoUrlInput("");
      const kb = estimateKb(dataUrl);
      notify(`Foto potret siap disimpan (${kb ? `${kb} KB` : "HD terkompresi"}).`);
    } catch {
      const isHeic = /\.heic$|\.heif$/i.test(file.name);
      const msg = isHeic
        ? "Format foto HEIC/HEIF tidak didukung browser ini. Ubah ke JPG atau PNG terlebih dahulu."
        : "Gagal memproses foto. Pastikan file berupa JPG, PNG, atau WebP.";
      setPhotoError(msg);
      notify(msg);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSaveForm(e: React.FormEvent) {
    e.preventDefault();
    if (!role.trim() || !name.trim()) {
      notify("Jabatan dan nama lengkap wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const record: ManagedOfficial = {
        id: editingId || `off-${Date.now().toString(36)}`,
        role: role.trim(),
        name: name.trim(),
        phone: phone.trim(),
        tier,
        status,
        period: period.trim(),
        nipd: nipd.trim(),
        education: education.trim(),
        workArea: workArea.trim(),
        duties: duties.trim(),
        showPhonePublic,
        photo,
      };

      const nextOfficials = editingId
        ? officials.map((o) => (o.id === editingId ? record : o))
        : [...officials, record];

      const ok = await persistOfficials(
        nextOfficials,
        editingId
          ? `Data ${record.name} berhasil diperbarui.`
          : `${record.name} ditambahkan ke struktur SOTK.`
      );
      if (ok) setComposerOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleMove(id: string, direction: -1 | 1) {
    const idx = officials.findIndex((o) => o.id === id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= officials.length) return;
    const next = [...officials];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    await persistOfficials(next, "Urutan struktur aparatur diperbarui.");
  }

  async function handleQuickToggleStatus(person: ManagedOfficial) {
    const cur = person.status || "Aktif";
    const nextStatus: OfficialStatus = cur === "Nonaktif" ? "Aktif" : "Nonaktif";
    const next = officials.map((o) => (o.id === person.id ? { ...o, status: nextStatus } : o));
    await persistOfficials(
      next,
      nextStatus === "Aktif"
        ? `${person.name} diaktifkan kembali di halaman publik.`
        : `${person.name} disembunyikan sementara (Nonaktif).`
    );
  }

  async function handleDelete(person: ManagedOfficial) {
    if (!window.confirm(`Hapus "${person.name} (${person.role})" dari struktur SOTK?`)) return;
    const next = officials.filter((o) => o.id !== person.id);
    await persistOfficials(next, `${person.name} dihapus dari SOTK.`);
  }

  async function handleCopyPhone(phoneRaw: string) {
    if (!phoneRaw.trim()) {
      notify("Nomor WhatsApp belum diisi.");
      return;
    }
    try {
      await navigator.clipboard.writeText(phoneRaw);
      notify(`Nomor ${formatPhoneDisplay(phoneRaw)} tersalin.`);
    } catch {
      notify(formatPhoneDisplay(phoneRaw));
    }
  }

  function handleExportCsv() {
    const header = [
      "Urutan",
      "Jabatan",
      "Nama Lengkap",
      "Kelompok",
      "Status",
      "No. WhatsApp",
      "Masa Jabatan",
      "Pendidikan",
      "NRPD / NIP",
      "Bidang / Wilayah",
    ];
    const rows = officials.map((o, i) => [
      String(i + 1),
      o.role,
      o.name,
      TIER_META[o.tier]?.short || o.tier,
      o.status || "Aktif",
      o.phone ? formatPhoneDisplay(o.phone) : "-",
      o.period || "-",
      o.education || "-",
      o.nipd || "-",
      o.workArea || "-",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sotk-aparatur-desa-kampung-baru.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Daftar kontak & SOTK berhasil diunduh (CSV Excel).");
  }

  const chartLeaders = officials.filter((o) => o.tier === "pimpinan" || o.tier === "bpd");
  const chartSekretariat = officials.filter((o) => o.tier === "sekretariat");
  const chartKaur = officials.filter((o) => o.tier === "kaur");
  const chartKasi = officials.filter((o) => o.tier === "kasi");
  const chartKadus = officials.filter((o) => o.tier === "kadus");

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white border border-[#0d2b24]/10 p-5 sm:p-6 shadow-[0_12px_36px_-26px_rgba(6,21,35,0.22)] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0d2b24]">
              Studio Struktur &amp; Aparatur Desa (SOTK)
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700/10 px-2.5 py-0.5 font-semibold text-emerald-900">
                <UsersThree size={13} weight="fill" />
                {activeCount} Aktif dari {officials.length}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0d2b24]/6 px-2.5 py-0.5 font-semibold text-slate-700">
                <Camera size={13} weight="fill" />
                {withPhotoCount}/{officials.length} Sudah Ada Foto
              </span>
              {missingPhotoCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("grid");
                    setOnlyMissingPhoto((v) => !v);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold transition-colors",
                    onlyMissingPhoto
                      ? "bg-amber-500 text-white"
                      : "bg-amber-500/15 text-amber-900 hover:bg-amber-500/25"
                  )}
                >
                  <span>{missingPhotoCount} Belum Ada Foto</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full bg-[#faf9f5] border border-[#0d2b24]/12 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors",
                  viewMode === "grid" ? "bg-[#0d2b24] text-white" : "text-slate-600 hover:text-[#0d2b24]"
                )}
              >
                <SquaresFour size={14} weight={viewMode === "grid" ? "fill" : "regular"} />
                <span>Kartu</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("chart")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors",
                  viewMode === "chart" ? "bg-[#0d2b24] text-white" : "text-slate-600 hover:text-[#0d2b24]"
                )}
              >
                <TreeStructure size={14} weight={viewMode === "chart" ? "fill" : "regular"} />
                <span>Bagan SOTK</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0d2b24]/14 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0d2b24] hover:bg-[#faf9f5]"
            >
              <DownloadSimple size={15} />
              <span>Export Excel</span>
            </button>

            <button
              type="button"
              onClick={openNewModal}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(4,120,87,0.7)] hover:bg-emerald-800 active:scale-[0.98] transition-all"
            >
              <Plus size={16} weight="bold" />
              <span>Tambah Aparatur</span>
            </button>
          </div>
        </div>

        {viewMode === "grid" && (
          <div className="space-y-3 pt-4 border-t border-[#0d2b24]/8">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <MagnifyingGlass
                  size={16}
                  weight="light"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama aparatur, jabatan, NRPD, bidang tugas, atau nomor WA..."
                  className="w-full rounded-2xl border border-[#0d2b24]/15 bg-[#faf9f5] pl-10 pr-4 py-2.5 text-xs text-[#0d2b24] placeholder:text-slate-500 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>
              {isFiltering && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setTierFilter("Semua");
                    setOnlyMissingPhoto(false);
                  }}
                  className="rounded-2xl border border-[#0d2b24]/15 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#faf9f5] shrink-0"
                >
                  Reset Filter
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTierFilter("Semua")}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors",
                  tierFilter === "Semua"
                    ? "bg-[#0d2b24] text-white"
                    : "bg-[#faf9f5] text-slate-600 border border-[#0d2b24]/10 hover:border-emerald-700/35"
                )}
              >
                Semua <span className={tierFilter === "Semua" ? "text-emerald-300" : "text-slate-400"}>({officials.length})</span>
              </button>
              {TIER_LIST.map((t) => {
                const count = officials.filter((o) => o.tier === t).length;
                const active = tierFilter === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTierFilter(t)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors",
                      active
                        ? "bg-[#0d2b24] text-white"
                        : "bg-[#faf9f5] text-slate-600 border border-[#0d2b24]/10 hover:border-emerald-700/35"
                    )}
                  >
                    {TIER_META[t].short}{" "}
                    <span className={active ? "text-emerald-300" : "text-slate-400"}>({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {viewMode === "grid" && (
        <>
          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white border border-dashed border-[#0d2b24]/20 p-12 text-center space-y-3">
              <p className="text-base font-bold text-[#0d2b24]">Tidak ada aparatur yang cocok</p>
              <p className="text-xs text-slate-600">
                Ubah kata kunci pencarian atau tambah aparatur baru dengan tombol di atas.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTierFilter("Semua");
                  setOnlyMissingPhoto(false);
                }}
                className="rounded-full bg-[#0d2b24] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Tampilkan Semua
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((person) => {
                const realIdx = officials.findIndex((o) => o.id === person.id);
                const st: OfficialStatus = person.status || "Aktif";
                const isHidden = st === "Nonaktif";
                const isPrivatePhone = person.showPhonePublic === false;
                const meta = TIER_META[person.tier] || TIER_META.kasi;

                return (
                  <article
                    key={person.id}
                    className={cn(
                      "rounded-3xl bg-white border p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-[0_18px_40px_-28px_rgba(6,21,35,0.28)]",
                      isHidden
                        ? "border-dashed border-slate-300 bg-slate-50/70 opacity-85"
                        : meta.darkCard
                        ? "border-amber-400/50 ring-1 ring-amber-300/25"
                        : "border-[#0d2b24]/10"
                    )}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start gap-3.5">
                        <div className="relative h-16 w-16 shrink-0">
                          {person.photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={person.photo}
                              alt={person.name}
                              className="h-16 w-16 rounded-2xl object-cover ring-1 ring-[#0d2b24]/12"
                            />
                          ) : (
                            <div
                              className={cn(
                                "flex h-16 w-16 items-center justify-center rounded-2xl font-bold text-lg",
                                meta.darkCard
                                  ? "bg-[#0d2b24] text-amber-300"
                                  : "bg-emerald-900/10 text-emerald-950"
                              )}
                            >
                              {getInitials(person.name)}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(person)}
                            title="Ubah foto & profil"
                            className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white border border-[#0d2b24]/15 text-[#0d2b24] shadow-sm hover:bg-emerald-50"
                          >
                            <Camera size={12} weight="bold" />
                          </button>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                                meta.badge
                              )}
                            >
                              {meta.short}
                            </span>
                            <span
                              className={cn(
                                "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                                STATUS_BADGE[st]
                              )}
                            >
                              {st}
                            </span>
                            {!person.photo && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                Belum foto
                              </span>
                            )}
                          </div>

                          <p className="text-xs font-semibold text-emerald-800">{person.role}</p>
                          <h3 className="text-base font-bold tracking-tight text-[#0d2b24] leading-snug truncate">
                            {person.name}
                          </h3>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-[#faf9f5] border border-[#0d2b24]/8 p-3 space-y-1.5 text-[11.5px]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-[#0d2b24]">
                            {person.phone ? formatPhoneDisplay(person.phone) : "Belum ada no. WA"}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              isPrivatePhone
                                ? "bg-slate-200 text-slate-700"
                                : "bg-emerald-700/10 text-emerald-900"
                            )}
                          >
                            {isPrivatePhone ? <EyeSlash size={11} /> : <Eye size={11} />}
                            {isPrivatePhone ? "Privat" : "Publik"}
                          </span>
                        </div>

                        {(person.nipd || person.period || person.workArea) && (
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 pt-1 border-t border-[#0d2b24]/8">
                            {person.nipd && <span className="font-mono">NRPD: {person.nipd}</span>}
                            {person.period && <span>Periode: {person.period}</span>}
                            {person.workArea && (
                              <span className="truncate max-w-full">{person.workArea}</span>
                            )}
                          </div>
                        )}

                        {person.duties && (
                          <p className="text-[11px] leading-relaxed text-slate-600 line-clamp-2 pt-1 border-t border-[#0d2b24]/8">
                            {person.duties}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#0d2b24]/8">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(person)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#0d2b24] px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
                        >
                          <PencilSimple size={13} weight="bold" />
                          <span>Edit</span>
                        </button>

                        {person.phone && (
                          <a
                            href={toWhatsAppUrl(
                              person.phone,
                              `Halo ${person.role} Desa Kampung Baru (${person.name}),`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat WhatsApp"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-700/20 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          >
                            <WhatsappLogo size={15} weight="fill" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleCopyPhone(person.phone)}
                          title="Salin nomor WhatsApp"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0d2b24]/14 bg-white text-slate-700 hover:bg-[#faf9f5]"
                        >
                          <Copy size={13} />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {!isFiltering && (
                          <>
                            <button
                              type="button"
                              disabled={realIdx <= 0}
                              onClick={() => handleMove(person.id, -1)}
                              title="Geser urutan ke atas"
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#0d2b24]/12 bg-white text-slate-700 hover:bg-[#faf9f5] disabled:opacity-35"
                            >
                              <ArrowUp size={12} weight="bold" />
                            </button>
                            <button
                              type="button"
                              disabled={realIdx >= officials.length - 1}
                              onClick={() => handleMove(person.id, 1)}
                              title="Geser urutan ke bawah"
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#0d2b24]/12 bg-white text-slate-700 hover:bg-[#faf9f5] disabled:opacity-35"
                            >
                              <ArrowDown size={12} weight="bold" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleQuickToggleStatus(person)}
                          title={isHidden ? "Aktifkan di web" : "Sembunyikan (Nonaktif)"}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#0d2b24]/12 bg-white text-slate-700 hover:bg-amber-50"
                        >
                          {isHidden ? <Eye size={13} /> : <EyeSlash size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(person)}
                          title="Hapus aparatur"
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 hover:bg-red-50"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {viewMode === "chart" && (
        <div className="rounded-3xl bg-white border border-[#0d2b24]/10 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Bagan Struktur Organisasi &amp; Tata Kerja
            </p>
            <p className="text-xs text-slate-500">
              Klik kartu aparatur mana saja untuk mengedit foto, tupoksi, atau data jabatan.
            </p>
          </div>

          {chartLeaders.length > 0 && (
            <div className="space-y-2">
              <p className="text-center text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Pimpinan Pemerintahan &amp; BPD
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                {chartLeaders.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="w-full sm:w-64 rounded-2xl bg-[#0d2b24] p-4 text-left text-white ring-1 ring-amber-400/40 hover:ring-emerald-400 transition-all flex items-center gap-3.5"
                  >
                    {p.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.photo} alt={p.name} className="h-12 w-12 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 font-bold text-sm">
                        {getInitials(p.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-amber-300">{p.role}</p>
                      <p className="text-sm font-bold truncate">{p.name}</p>
                      {p.period && <p className="text-[10.5px] text-slate-400">{p.period}</p>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {chartSekretariat.length > 0 && (
            <>
              <div className="mx-auto h-6 w-px bg-[#0d2b24]/20" />
              <div className="space-y-2">
                <p className="text-center text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Sekretariat Desa
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  {chartSekretariat.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="w-full sm:w-64 rounded-2xl bg-emerald-950/5 border border-emerald-700/25 p-4 text-left hover:border-emerald-700 transition-all flex items-center gap-3.5"
                    >
                      {p.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.photo} alt={p.name} className="h-12 w-12 rounded-xl object-cover shrink-0" />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white font-bold text-sm">
                          {getInitials(p.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-emerald-800">{p.role}</p>
                        <p className="text-sm font-bold text-[#0d2b24] truncate">{p.name}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="mx-auto h-6 w-px bg-[#0d2b24]/20" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#0d2b24]/12">
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-800">
                Kepala Urusan (Kaur) ({chartKaur.length})
              </p>
              <div className="space-y-2">
                {chartKaur.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="w-full rounded-2xl border border-[#0d2b24]/10 bg-[#faf9f5] p-3 text-left hover:border-emerald-700/45 flex items-center gap-3"
                  >
                    {p.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.photo} alt={p.name} className="h-10 w-10 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0d2b24] text-emerald-200 font-bold text-xs">
                        {getInitials(p.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-teal-800">{p.role}</p>
                      <p className="text-sm font-bold text-[#0d2b24] truncate">{p.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-800">
                Pelaksana Teknis / Kasi ({chartKasi.length})
              </p>
              <div className="space-y-2">
                {chartKasi.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="w-full rounded-2xl border border-[#0d2b24]/10 bg-[#faf9f5] p-3 text-left hover:border-emerald-700/45 flex items-center gap-3"
                  >
                    {p.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.photo} alt={p.name} className="h-10 w-10 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0d2b24] text-sky-200 font-bold text-xs">
                        {getInitials(p.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-sky-800">{p.role}</p>
                      <p className="text-sm font-bold text-[#0d2b24] truncate">{p.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#0d2b24]/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-800">
                Pelaksana Kewilayahan / Kepala Dusun ({chartKadus.length})
              </p>
              <button
                type="button"
                onClick={openNewModal}
                className="text-xs font-semibold text-emerald-800 hover:underline"
              >
                + Tambah Kadus
              </button>
            </div>
            {chartKadus.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#0d2b24]/15 bg-[#faf9f5] px-4 py-4 text-center text-xs text-slate-500">
                Belum ada Kepala Dusun yang ditambahkan. Klik &quot;+ Tambah Kadus&quot; untuk melengkapi struktur.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {chartKadus.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="rounded-2xl border border-[#0d2b24]/10 bg-[#faf9f5] p-3 text-left hover:border-emerald-700/45 flex items-center gap-3"
                  >
                    {p.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.photo} alt={p.name} className="h-10 w-10 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-900/15 text-orange-950 font-bold text-xs">
                        {getInitials(p.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-orange-800">{p.role}</p>
                      <p className="text-sm font-bold text-[#0d2b24] truncate">{p.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editor Profil Aparatur SOTK"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2b24]/80 backdrop-blur-md p-2 sm:p-5"
        >
          <form
            onSubmit={handleSaveForm}
            className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] bg-[#faf9f5] shadow-2xl border border-white/15"
          >
            <div className="flex items-center justify-between gap-3 bg-[#0d2b24] px-5 sm:px-7 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <IdentificationCard size={19} weight="fill" />
                </span>
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    {editingId ? "Edit Profil Aparatur SOTK" : "Tambah Aparatur SOTK Baru"}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Data otomatis sinkron ke halaman Profil &amp; Bagan Struktur Desa
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Tutup editor aparatur"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-5">
                {!editingId && (
                  <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-4 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Isi Cepat Jabatan Tambahan
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ROLE_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.role}
                          type="button"
                          onClick={() => {
                            setRole(tpl.role);
                            setTier(tpl.tier);
                            setWorkArea(tpl.workArea);
                            setDuties(tpl.duties);
                          }}
                          className="rounded-full border border-[#0d2b24]/14 bg-[#faf9f5] px-3 py-1 text-[11.5px] font-semibold text-[#0d2b24] hover:border-emerald-700/45 hover:bg-emerald-50"
                        >
                          + {tpl.role}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="sotk-role" className="block text-xs font-bold text-[#0d2b24] mb-1">
                        Jabatan Resmi
                      </label>
                      <input
                        id="sotk-role"
                        type="text"
                        required
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="Contoh: Kepala Dusun I"
                        className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm font-semibold text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="sotk-name" className="block text-xs font-bold text-[#0d2b24] mb-1">
                        Nama Lengkap &amp; Gelar
                      </label>
                      <input
                        id="sotk-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama lengkap beserta gelar"
                        className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm font-semibold text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="sotk-tier" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                        Kelompok Struktur
                      </label>
                      <select
                        id="sotk-tier"
                        value={tier}
                        onChange={(e) => setTier(e.target.value as Tier)}
                        className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2.5 text-xs font-semibold text-[#0d2b24]"
                      >
                        {TIER_LIST.map((t) => (
                          <option key={t} value={t}>
                            {TIER_META[t].label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sotk-status" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                        Status Jabatan
                      </label>
                      <select
                        id="sotk-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as OfficialStatus)}
                        className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2.5 text-xs font-semibold text-[#0d2b24]"
                      >
                        <option value="Aktif">Aktif (Tampil di Web)</option>
                        <option value="Plt.">Plt. (Pelaksana Tugas)</option>
                        <option value="Cuti">Cuti Sementara</option>
                        <option value="Nonaktif">Nonaktif (Sembunyikan dari Web)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="sotk-phone" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                        Nomor WhatsApp
                      </label>
                      <input
                        id="sotk-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 font-mono text-sm text-[#0d2b24]"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#0d2b24]/12 bg-[#faf9f5] px-3.5 py-2.5 cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-[#0d2b24]">Tampilkan WA Publik</p>
                          <p className="text-[10.5px] text-slate-500">
                            Matikan jika nomor bersifat internal
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={showPhonePublic}
                          onChange={(e) => setShowPhonePublic(e.target.checked)}
                          className="h-4 w-4 accent-emerald-700"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Portrait Uploader with Native Label */}
                <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#0d2b24] flex items-center gap-1.5">
                      <Camera size={16} className="text-emerald-700" />
                      <span>Foto Potret Resmi Aparatur</span>
                    </p>
                    {photoKb !== null && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-800">
                        ~{photoKb} KB
                      </span>
                    )}
                  </div>

                  <input
                    id="sotk-portrait-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.currentTarget.value = "";
                      if (f) processPortraitFile(f);
                    }}
                  />
                  <label
                    htmlFor="sotk-portrait-file"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) processPortraitFile(f);
                    }}
                    className={cn(
                      "block cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-colors",
                      dragActive
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-[#0d2b24]/18 bg-[#faf9f5] hover:border-emerald-700/50 hover:bg-emerald-50/40"
                    )}
                  >
                    {photo ? (
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo}
                          alt="Foto potret terpilih"
                          className="h-16 w-16 rounded-2xl object-cover ring-2 ring-emerald-600/30"
                        />
                        <div className="text-center sm:text-left">
                          <p className="text-xs font-bold text-emerald-900">
                            {uploadingPhoto ? "Memproses foto..." : "Foto siap disimpan! Klik di sini untuk ganti foto"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            Jangan lupa klik tombol &quot;Simpan Perubahan&quot; di kanan bawah
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <CloudArrowUp size={26} weight="light" className="mx-auto text-emerald-700" />
                        <p className="mt-1.5 text-xs font-bold text-[#0d2b24]">
                          {uploadingPhoto
                            ? "Sedang memproses & mengompresi foto..."
                            : "Klik untuk pilih foto potret atau seret ke sini"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          JPG / PNG / WebP, dikompresi otomatis agar cepat dimuat
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0d2b24] px-4 py-1.5 text-[11px] font-semibold text-white">
                          <Camera size={13} weight="bold" />
                          <span>Pilih Foto dari Perangkat</span>
                        </span>
                      </>
                    )}
                  </label>

                  {photoError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                    >
                      {photoError}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={photoUrlInput}
                      onChange={(e) => {
                        setPhotoUrlInput(e.target.value);
                        if (e.target.value.startsWith("http")) setPhoto(e.target.value);
                      }}
                      placeholder="Atau tempel URL foto https://..."
                      className="flex-1 rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24]"
                    />
                    {photo && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhoto(undefined);
                          setPhotoUrlInput("");
                        }}
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 shrink-0"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5 space-y-4">
                  <p className="text-xs font-bold text-[#0d2b24]">
                    Detail Profil &amp; Tugas Pokok (Opsional)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="sotk-period" className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Masa Jabatan
                      </label>
                      <input
                        id="sotk-period"
                        type="text"
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        placeholder="2021 - 2029"
                        className="w-full rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sotk-edu" className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Pendidikan Terakhir
                      </label>
                      <input
                        id="sotk-edu"
                        type="text"
                        value={education}
                        onChange={(e) => setEducation(e.target.value)}
                        placeholder="S1 / SMA"
                        className="w-full rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sotk-nipd" className="block text-[11px] font-semibold text-slate-600 mb-1">
                        NRPD / NIP
                      </label>
                      <input
                        id="sotk-nipd"
                        type="text"
                        value={nipd}
                        onChange={(e) => setNipd(e.target.value)}
                        placeholder="Opsional"
                        className="w-full rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 font-mono text-xs text-[#0d2b24]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {EDUCATION_PRESETS.map((edu) => (
                      <button
                        key={edu}
                        type="button"
                        onClick={() => setEducation(edu)}
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10.5px] font-medium",
                          education === edu
                            ? "bg-[#0d2b24] text-white"
                            : "bg-[#faf9f5] text-slate-600 hover:bg-emerald-50"
                        )}
                      >
                        {edu}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label htmlFor="sotk-area" className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Bidang / Wilayah Tugas
                    </label>
                    <input
                      id="sotk-area"
                      type="text"
                      value={workArea}
                      onChange={(e) => setWorkArea(e.target.value)}
                      placeholder="Contoh: Urusan Keuangan & APBDes"
                      className="w-full rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24]"
                    />
                  </div>

                  <div>
                    <label htmlFor="sotk-duties" className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Tupoksi / Tugas Pokok Singkat
                    </label>
                    <textarea
                      id="sotk-duties"
                      rows={3}
                      value={duties}
                      onChange={(e) => setDuties(e.target.value)}
                      placeholder="Jelaskan tugas utama aparatur..."
                      className="w-full rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs leading-relaxed text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-0 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Pratinjau Kartu di Halaman /profil
                  </p>

                  <div
                    className={cn(
                      "p-1.5 rounded-[1.75rem]",
                      TIER_META[tier].darkCard
                        ? "bg-[#0d2b24]/10 ring-1 ring-[#0d2b24]/15"
                        : "bg-[#0d2b24]/[0.04] ring-1 ring-[#0d2b24]/10"
                    )}
                  >
                    <div
                      className={cn(
                        "rounded-[calc(1.75rem-0.375rem)] p-6 space-y-5",
                        TIER_META[tier].darkCard
                          ? "bg-[#0d2b24] text-white"
                          : "bg-white text-[#0d2b24]"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        {photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={photo}
                            alt="Pratinjau foto"
                            className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-white/20"
                          />
                        ) : (
                          <div
                            className={cn(
                              "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-bold text-lg",
                              TIER_META[tier].darkCard
                                ? "bg-emerald-500/20 border border-emerald-300/30 text-amber-200"
                                : "bg-[#0d2b24] text-emerald-200"
                            )}
                          >
                            {getInitials(name || "Kampung Baru")}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p
                              className={cn(
                                "text-xs font-semibold",
                                TIER_META[tier].darkCard ? "text-amber-300" : "text-emerald-800"
                              )}
                            >
                              {role.trim() || "Jabatan Aparatur"}
                            </p>
                            {status !== "Aktif" && (
                              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-[#0d2b24]">
                                {status}
                              </span>
                            )}
                          </div>
                          <h4 className="mt-0.5 text-lg font-bold tracking-tight truncate">
                            {name.trim() || "Nama Lengkap Aparatur"}
                          </h4>
                          {(period || workArea) && (
                            <p
                              className={cn(
                                "text-[11px] truncate",
                                TIER_META[tier].darkCard ? "text-slate-300" : "text-slate-500"
                              )}
                            >
                              {[workArea, period].filter(Boolean).join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>

                      {duties.trim() && (
                        <p
                          className={cn(
                            "text-xs leading-relaxed line-clamp-3",
                            TIER_META[tier].darkCard ? "text-slate-300" : "text-slate-600"
                          )}
                        >
                          {duties}
                        </p>
                      )}

                      {(education || nipd) && (
                        <div
                          className={cn(
                            "flex flex-wrap gap-3 text-[11px]",
                            TIER_META[tier].darkCard ? "text-slate-300" : "text-slate-600"
                          )}
                        >
                          {education && (
                            <span className="inline-flex items-center gap-1">
                              <GraduationCap size={13} />
                              {education}
                            </span>
                          )}
                          {nipd && (
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Briefcase size={13} />
                              {nipd}
                            </span>
                          )}
                        </div>
                      )}

                      <div
                        className={cn(
                          "flex items-center justify-between pt-4 border-t text-xs",
                          TIER_META[tier].darkCard
                            ? "border-white/12 text-slate-300"
                            : "border-[#0d2b24]/8 text-slate-600"
                        )}
                      >
                        <span className="font-mono tabular-nums">
                          {showPhonePublic && phone
                            ? formatPhoneDisplay(phone)
                            : "Kontak via Kantor Desa"}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold",
                            TIER_META[tier].darkCard
                              ? "bg-emerald-500 text-[#04141f]"
                              : "bg-emerald-700/10 text-emerald-900"
                          )}
                        >
                          <WhatsappLogo size={13} weight="fill" />
                          <span>WhatsApp</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {status === "Nonaktif" && (
                    <p className="rounded-2xl bg-amber-50 border border-amber-300/60 px-4 py-3 text-xs text-amber-900">
                      Status <strong>Nonaktif</strong>: aparatur tersimpan di arsip admin namun tidak ditampilkan di halaman publik <strong>/profil</strong>.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0d2b24]/10 bg-white px-5 sm:px-7 py-4">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <CheckCircle size={15} weight="fill" className="text-emerald-700" />
                <span>Tersimpan langsung ke Neon Postgres</span>
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setComposerOpen(false)}
                  className="rounded-full border border-[#0d2b24]/15 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#faf9f5]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 shadow-sm"
                >
                  <CheckCircle size={15} weight="bold" />
                  <span>
                    {saving
                      ? "Menyimpan..."
                      : editingId
                      ? "Simpan Perubahan"
                      : "Tambah ke SOTK"}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
