"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowSquareOut,
  CheckCircle,
  CloudArrowUp,
  Copy,
  Eye,
  EyeSlash,
  Globe,
  Image as ImageIcon,
  LinkSimple,
  MagnifyingGlass,
  PencilSimple,
  PlayCircle,
  Plus,
  Sparkle,
  Star,
  Trash,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import {
  compressImageToDataUrl,
  mutateAdminCms,
  type ManagedNewsArticle,
} from "@/lib/kpbaru-store";
import { VILLAGE_PROFILE, type NewsArticle } from "@/lib/kpbaru-data";
import { cn, extractYouTubeEmbedUrl } from "@/lib/utils";

const CATEGORIES: NewsArticle["category"][] = [
  "Pengumuman",
  "Pembangunan",
  "Pemerintahan",
  "Ekonomi Desa",
  "Transparansi",
  "Lingkungan",
];

const CATEGORY_BADGE: Record<NewsArticle["category"], string> = {
  Pengumuman: "bg-emerald-700/12 text-emerald-900 border-emerald-700/20",
  Pembangunan: "bg-sky-700/12 text-sky-900 border-sky-700/20",
  Pemerintahan: "bg-slate-800/10 text-slate-900 border-slate-800/20",
  "Ekonomi Desa": "bg-amber-600/15 text-amber-900 border-amber-600/25",
  Transparansi: "bg-teal-700/12 text-teal-900 border-teal-700/20",
  Lingkungan: "bg-lime-700/12 text-lime-900 border-lime-700/25",
};

const GALLERY_PRESETS = [
  { label: "Balai Desa", src: "/images/balai-kpbaru.jpg" },
  { label: "Bebek BUMDes", src: "/images/bumdes-bebek.jpg" },
  { label: "Beras & Minyak", src: "/images/bumdes-beras.jpg" },
  { label: "Jalan & Irigasi", src: "/images/infrastruktur-kpbaru.jpg" },
  { label: "Musyawarah", src: "/images/musyawarah-kpbaru.jpg" },
  { label: "Panorama", src: "/images/hero-kpbaru.jpg" },
];

const AUTHOR_PRESETS = [
  "Sekretariat Desa Kampung Baru",
  "Operator Desa Kampung Baru",
  "Kaur Keuangan Desa Kampung Baru",
  "Kasi Pelayanan Desa Kampung Baru",
  "BUMDes Abhipraya Sakti",
];

const WRITING_TEMPLATES: {
  label: string;
  category: NewsArticle["category"];
  title: string;
  excerpt: string;
  body: string;
}[] = [
  {
    label: "Pengumuman Warga",
    category: "Pengumuman",
    title: "Pengumuman Jadwal Pelayanan Administrasi Desa Kampung Baru",
    excerpt:
      "Informasi resmi jadwal layanan dan syarat administrasi 11 jenis surat warga Desa Kampung Baru.",
    body: "Pemerintah Desa Kampung Baru menginformasikan kepada seluruh warga di 13 RT dan 4 RW mengenai jadwal pelayanan administrasi kantor desa.\n\nWarga yang hendak mengurus surat keterangan dimohon menyiapkan fotokopi KTP Elektronik, Kartu Keluarga (KK), dan pengantar RT/RW setempat ke Balai Desa di Jl. Cibeo - Seuat KM. 2.\n\nPermohonan surat juga dapat diajukan secara online 24 jam melalui menu Ajukan Surat di portal resmi desa atau WhatsApp Layanan 0838-1259-5909.",
  },
  {
    label: "Laporan Pembangunan",
    category: "Pembangunan",
    title: "Progres Pembangunan Jalan, Irigasi & Ruang Publik Desa Kampung Baru",
    excerpt:
      "Pembaruan realisasi pembangunan fisik desa untuk mendukung mobilitas dan kenyamanan masyarakat.",
    body: "Pemerintah Desa Kampung Baru terus merealisasikan pembangunan prasarana jalan lingkungan, saluran irigasi, dan ruang publik secara terarah.\n\nPelaksanaan pekerjaan melibatkan unsur perangkat desa, tokoh masyarakat, dan partisipasi gotong royong warga di wilayah RT/RW terkait agar mutu pembangunan terjaga optimal.\n\nPemerintah desa mengajak seluruh warga bersama-sama merawat infrastruktur dan menjaga kebersihan lingkungan.",
  },
  {
    label: "Kegiatan & BUMDes",
    category: "Ekonomi Desa",
    title: "Update Unit Usaha Peternakan Bebek & Pangan BUMDes Abhipraya Sakti",
    excerpt:
      "Perkembangan penetasan anak bebek (meri) dan layanan beras lokal serta minyak goreng bagi warga.",
    body: "BUMDes Abhipraya Sakti Desa Kampung Baru terus mengoptimalkan unit peternakan bebek/itik untuk penetasan anakan bebek (meri) berkualitas serta layanan niaga beras dan minyak goreng.\n\nKehadiran unit usaha produktif ini mendukung visi Desa Kreatif yang Mandiri dan Sejahtera bagi masyarakat Kecamatan Petir.\n\nWarga dan peternak yang berminat memesan produk BUMDes dapat langsung menghubungi WhatsApp resmi 0819-0688-7649.",
  },
];

function formatDateId(isoDate: string): string {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function estimateKbFromDataUrl(src: string): number | null {
  if (!src.startsWith("data:")) return null;
  const base64 = src.split(",")[1] || "";
  return Math.round((base64.length * 0.75) / 1024);
}

export function NewsroomPanel({
  news,
  notify,
}: {
  news: ManagedNewsArticle[];
  notify: (msg: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"Semua" | NewsArticle["category"]>("Semua");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [sortBy, setSortBy] = useState<"order" | "views" | "title">("order");

  const [composerOpen, setComposerOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"card" | "article">("card");
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverError, setCoverError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [category, setCategory] = useState<NewsArticle["category"]>("Pengumuman");
  const [author, setAuthor] = useState("Sekretariat Desa Kampung Baru");
  const [dateDisplay, setDateDisplay] = useState(() => formatDateId(getTodayIso()));
  const [datePickerVal, setDatePickerVal] = useState(getTodayIso);
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState("/images/balai-kpbaru.jpg");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    if (!composerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setComposerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [composerOpen]);

  const publishedCount = news.filter((n) => n.status !== "draft").length;
  const draftCount = news.filter((n) => n.status === "draft").length;
  const featuredArticle = news.find((n) => n.featured);
  const totalViews = news.reduce((acc, n) => acc + (n.views || 0), 0);

  const filteredNews = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = news.filter((item) => {
      const st = item.status === "draft" ? "draft" : "published";
      const okStatus = statusFilter === "all" || st === statusFilter;
      const okCat = catFilter === "Semua" || item.category === catFilter;
      const okSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q);
      return okStatus && okCat && okSearch;
    });

    if (sortBy === "views") {
      return [...list].sort((a, b) => (b.views || 0) - (a.views || 0));
    }
    if (sortBy === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, "id"));
    }
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [news, search, catFilter, statusFilter, sortBy]);

  const wordCount = useMemo(() => {
    const trimmed = body.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [body]);
  const estimatedReadMin = Math.max(1, Math.ceil(wordCount / 180));
  const youtubeEmbed = extractYouTubeEmbedUrl(youtubeUrl);
  const coverKb = estimateKbFromDataUrl(image);

  function openNewComposer() {
    setEditingSlug(null);
    setTitle("");
    setCustomSlug("");
    setCategory("Pengumuman");
    setAuthor("Sekretariat Desa Kampung Baru");
    const today = getTodayIso();
    setDatePickerVal(today);
    setDateDisplay(formatDateId(today));
    setExcerpt("");
    setBody("");
    setImage("/images/balai-kpbaru.jpg");
    setImageUrlInput("");
    setYoutubeUrl("");
    setStatus("published");
    setFeatured(false);
    setPreviewMode("card");
    setCoverError("");
    setComposerOpen(true);
  }

  function openEditComposer(article: ManagedNewsArticle) {
    setEditingSlug(article.slug);
    setTitle(article.title);
    setCustomSlug(article.slug);
    setCategory(article.category);
    setAuthor(article.author);
    setDateDisplay(article.date);
    setDatePickerVal(getTodayIso());
    setExcerpt(article.excerpt);
    setBody(article.content.join("\n\n"));
    setImage(article.image);
    setImageUrlInput(article.image.startsWith("http") ? article.image : "");
    setYoutubeUrl(article.youtubeUrl || "");
    setStatus(article.status === "draft" ? "draft" : "published");
    setFeatured(Boolean(article.featured));
    setPreviewMode("card");
    setCoverError("");
    setComposerOpen(true);
  }

  async function processCoverFile(file: File) {
    setCoverError("");
    setUploadingCover(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 1200);
      setImage(dataUrl);
      setImageUrlInput("");
      const kb = estimateKbFromDataUrl(dataUrl);
      notify(`Foto cover siap disimpan (${kb ? `${kb} KB` : "HD terkompresi"}).`);
    } catch {
      const isHeic = /\.heic$|\.heif$/i.test(file.name);
      const msg = isHeic
        ? "Format HEIC/HEIF belum didukung browser ini. Ubah ke JPG atau PNG terlebih dahulu."
        : "Gagal memproses gambar. Gunakan file JPG, PNG, atau WebP.";
      setCoverError(msg);
      notify(msg);
    } finally {
      setUploadingCover(false);
    }
  }

  function appendSnippet(snippet: string) {
    setBody((prev) => (prev.trim() ? `${prev.trim()}\n\n${snippet}` : snippet));
  }

  async function saveArticle(targetStatus: "published" | "draft") {
    if (!title.trim() || !body.trim()) {
      notify("Judul berita dan isi berita wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const paragraphs = body
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
      const finalExcerpt =
        excerpt.trim() ||
        `${paragraphs[0].slice(0, 155)}${paragraphs[0].length > 155 ? "..." : ""}`;
      const isNew = !editingSlug;
      const cleanCustomSlug = customSlug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "");
      const slug =
        editingSlug ||
        cleanCustomSlug ||
        `${title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 56)}-${Date.now().toString(36)}`;

      const existing = news.find((n) => n.slug === editingSlug);
      const article: ManagedNewsArticle = {
        slug,
        title: title.trim(),
        category,
        date: dateDisplay.trim() || formatDateId(getTodayIso()),
        readTime: `${estimatedReadMin} menit baca`,
        author: author.trim() || "Sekretariat Desa Kampung Baru",
        image: image || "/images/balai-kpbaru.jpg",
        excerpt: finalExcerpt,
        content: paragraphs,
        views: existing?.views || 1,
        status: targetStatus,
        featured,
        youtubeUrl: youtubeUrl.trim() || undefined,
      };

      const res = await mutateAdminCms({ action: "save_news", article, isNew }, (prev) => {
        const base = prev.news.map((n) =>
          featured && n.slug !== slug ? { ...n, featured: false } : n
        );
        return {
          ...prev,
          news: isNew
            ? [article, ...base]
            : base.map((item) => (item.slug === slug ? article : item)),
        };
      });

      if (res.ok) {
        setComposerOpen(false);
        notify(
          targetStatus === "draft"
            ? "Disimpan sebagai Draft (belum tampil di publik)."
            : isNew
            ? "Warta baru berhasil dipublikasikan!"
            : "Perubahan warta berhasil disimpan!"
        );
      } else {
        notify(res.error || "Gagal menyimpan warta.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleFeatured(article: ManagedNewsArticle) {
    const nextFeatured = !article.featured;
    const res = await mutateAdminCms(
      { action: "patch_news_flags", slug: article.slug, featured: nextFeatured },
      (prev) => ({
        ...prev,
        news: prev.news.map((n) => ({
          ...n,
          featured: n.slug === article.slug ? nextFeatured : nextFeatured ? false : n.featured,
        })),
      })
    );
    notify(
      res.ok
        ? nextFeatured
          ? "Artikel dipasang sebagai Berita Utama di halaman depan."
          : "Pin Berita Utama dilepas."
        : res.error || "Gagal memperbarui pin."
    );
  }

  async function handleToggleStatus(article: ManagedNewsArticle) {
    const nextStatus = article.status === "draft" ? "published" : "draft";
    const res = await mutateAdminCms(
      { action: "patch_news_flags", slug: article.slug, newsStatus: nextStatus },
      (prev) => ({
        ...prev,
        news: prev.news.map((n) => (n.slug === article.slug ? { ...n, status: nextStatus } : n)),
      })
    );
    notify(
      res.ok
        ? nextStatus === "published"
          ? "Berita dipublikasikan ke halaman warga."
          : "Berita dipindahkan ke Draft."
        : res.error || "Gagal mengubah status."
    );
  }

  async function handleDuplicate(article: ManagedNewsArticle) {
    const copySlug = `${article.slug}-salinan-${Date.now().toString(36)}`;
    const copyArticle: ManagedNewsArticle = {
      ...article,
      slug: copySlug,
      title: `${article.title} (Salinan)`,
      date: formatDateId(getTodayIso()),
      views: 1,
      status: "draft",
      featured: false,
    };
    const res = await mutateAdminCms(
      { action: "save_news", article: copyArticle, isNew: true },
      (prev) => ({ ...prev, news: [copyArticle, ...prev.news] })
    );
    notify(res.ok ? "Berita diduplikat sebagai Draft." : res.error || "Gagal menduplikat.");
  }

  async function handleDelete(article: ManagedNewsArticle) {
    if (!window.confirm(`Hapus permanen berita "${article.title}"?`)) return;
    const res = await mutateAdminCms({ action: "delete_news", slug: article.slug }, (prev) => ({
      ...prev,
      news: prev.news.filter((n) => n.slug !== article.slug),
    }));
    notify(res.ok ? "Berita berhasil dihapus." : res.error || "Gagal menghapus berita.");
  }

  async function handleCopyShareLink(article: ManagedNewsArticle) {
    const url = `${VILLAGE_PROFILE.siteUrl}/berita?artikel=${article.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      notify("Tautan berita tersalin, siap tempel ke grup WA!");
    } catch {
      notify(url);
    }
  }

  function handleShareWhatsApp(article: ManagedNewsArticle) {
    const url = `${VILLAGE_PROFILE.siteUrl}/berita?artikel=${article.slug}`;
    const msg = `*${article.title}*\n\n${article.excerpt}\n\nBaca selengkapnya di website resmi Desa Kampung Baru:\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white border border-[#0d2b24]/10 p-5 sm:p-6 shadow-[0_12px_36px_-26px_rgba(6,21,35,0.22)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0d2b24]">
              Studio Redaksi &amp; Warta Desa
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700/10 px-2.5 py-0.5 font-semibold text-emerald-900">
                <Globe size={13} weight="fill" />
                {publishedCount} Terbit
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-900">
                <EyeSlash size={13} weight="fill" />
                {draftCount} Draft
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0d2b24]/6 px-2.5 py-0.5 font-semibold text-slate-700">
                <Eye size={13} weight="fill" />
                {totalViews} Pembaca
              </span>
              {featuredArticle && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-900 max-w-[260px] truncate">
                  <Star size={12} weight="fill" className="shrink-0 text-amber-600" />
                  Utama: {featuredArticle.title}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={openNewComposer}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(4,120,87,0.7)] hover:bg-emerald-800 active:scale-[0.98] transition-all shrink-0"
          >
            <Plus size={16} weight="bold" />
            <span>Tulis Warta Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4 border-t border-[#0d2b24]/8">
          <div className="md:col-span-6 relative">
            <MagnifyingGlass
              size={16}
              weight="light"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul berita, penulis, atau isi ringkasan..."
              className="w-full rounded-2xl border border-[#0d2b24]/15 bg-[#faf9f5] pl-10 pr-4 py-2.5 text-xs text-[#0d2b24] placeholder:text-slate-500 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter status berita"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="w-full rounded-2xl border border-[#0d2b24]/15 bg-[#faf9f5] px-3.5 py-2.5 text-xs font-semibold text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
            >
              <option value="all">Semua Status ({news.length})</option>
              <option value="published">Terbit ({publishedCount})</option>
              <option value="draft">Draft ({draftCount})</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Urutkan berita"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full rounded-2xl border border-[#0d2b24]/15 bg-[#faf9f5] px-3.5 py-2.5 text-xs font-semibold text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
            >
              <option value="order">Urutkan: Berita Utama &amp; Terbaru</option>
              <option value="views">Urutkan: Pembaca Terbanyak</option>
              <option value="title">Urutkan: Judul A-Z</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["Semua", ...CATEGORIES] as const).map((cat) => {
            const active = catFilter === cat;
            const count =
              cat === "Semua" ? news.length : news.filter((n) => n.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors",
                  active
                    ? "bg-[#0d2b24] text-white"
                    : "bg-[#faf9f5] text-slate-600 border border-[#0d2b24]/10 hover:border-emerald-700/35 hover:text-[#0d2b24]"
                )}
              >
                {cat} <span className={active ? "text-emerald-300" : "text-slate-400"}>({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredNews.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#0d2b24]/20 p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#0d2b24]">Tidak ada warta yang sesuai filter</p>
          <p className="text-xs text-slate-600">
            Reset pencarian atau buat berita baru dengan tombol di atas.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCatFilter("Semua");
              setStatusFilter("all");
            }}
            className="rounded-full bg-[#0d2b24] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Tampilkan Semua
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredNews.map((article) => {
            const isDraft = article.status === "draft";
            const hasVideo = Boolean(extractYouTubeEmbedUrl(article.youtubeUrl));
            return (
              <article
                key={article.slug}
                className={cn(
                  "rounded-3xl bg-white border p-4 sm:p-5 transition-all hover:shadow-[0_18px_40px_-28px_rgba(6,21,35,0.28)] flex flex-col md:flex-row gap-4 sm:gap-5",
                  article.featured
                    ? "border-amber-400/70 ring-1 ring-amber-300/40"
                    : isDraft
                    ? "border-dashed border-amber-400/60 bg-amber-50/20"
                    : "border-[#0d2b24]/10"
                )}
              >
                <div className="relative w-full md:w-52 lg:w-56 aspect-[16/10] shrink-0 overflow-hidden rounded-2xl bg-[#0d2b24]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
                    {article.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0d2b24] shadow-sm">
                        <Star size={11} weight="fill" />
                        Utama
                      </span>
                    )}
                    {isDraft && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0d2b24]/90 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-300">
                        Draft
                      </span>
                    )}
                    {hasVideo && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10.5px] font-bold text-white">
                        <PlayCircle size={11} weight="fill" />
                        Video
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 font-semibold",
                          CATEGORY_BADGE[article.category] || CATEGORY_BADGE.Pengumuman
                        )}
                      >
                        {article.category}
                      </span>
                      <span className="text-slate-500">{article.date}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600">{article.author}</span>
                      <span className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#0d2b24]">
                        <Eye size={13} className="text-emerald-700" />
                        {article.views || 1} pembaca
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#0d2b24] leading-snug line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#0d2b24]/8">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditComposer(article)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0d2b24] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
                      >
                        <PencilSimple size={13} weight="bold" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(article)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                          article.featured
                            ? "border-amber-400 bg-amber-50 text-amber-900"
                            : "border-[#0d2b24]/14 bg-[#faf9f5] text-slate-700 hover:bg-amber-50"
                        )}
                      >
                        <Star size={13} weight={article.featured ? "fill" : "regular"} />
                        <span>{article.featured ? "Berita Utama" : "Pin Utama"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(article)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                          isDraft
                            ? "border-emerald-600/30 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                            : "border-[#0d2b24]/14 bg-[#faf9f5] text-slate-700 hover:bg-slate-100"
                        )}
                      >
                        {isDraft ? <Globe size={13} /> : <EyeSlash size={13} />}
                        <span>{isDraft ? "Publikasikan" : "Jadikan Draft"}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleShareWhatsApp(article)}
                        title="Bagikan ke WhatsApp"
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                      >
                        <WhatsappLogo size={14} weight="fill" />
                        <span className="hidden sm:inline">Share WA</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(article)}
                        title="Salin tautan artikel"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0d2b24]/14 bg-white text-slate-700 hover:bg-[#faf9f5]"
                      >
                        <LinkSimple size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDuplicate(article)}
                        title="Duplikat sebagai Draft"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0d2b24]/14 bg-white text-slate-700 hover:bg-[#faf9f5]"
                      >
                        <Copy size={14} />
                      </button>

                      {!isDraft && (
                        <Link
                          href={`/berita?artikel=${article.slug}`}
                          target="_blank"
                          title="Buka di halaman publik"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0d2b24]/14 bg-white text-slate-700 hover:bg-[#faf9f5]"
                        >
                          <ArrowSquareOut size={14} />
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(article)}
                        title="Hapus berita"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 hover:bg-red-50"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editor Warta Desa Kampung Baru"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2b24]/80 backdrop-blur-md p-2 sm:p-5"
        >
          <div className="flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] bg-[#faf9f5] shadow-2xl border border-white/15">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0d2b24] px-5 sm:px-7 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <Sparkle size={18} weight="fill" />
                </span>
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    {editingSlug ? "Edit Warta Desa" : "Tulis Warta Desa Baru"}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    {wordCount} kata · estimasi {estimatedReadMin} menit baca
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Tutup editor"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-5">
                {!editingSlug && (
                  <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-4 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Template Cepat Sekali Klik
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {WRITING_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.label}
                          type="button"
                          onClick={() => {
                            setCategory(tpl.category);
                            setTitle(tpl.title);
                            setExcerpt(tpl.excerpt);
                            setBody(tpl.body);
                            notify(`Template "${tpl.label}" dimuat, silakan sesuaikan isinya.`);
                          }}
                          className="rounded-full border border-[#0d2b24]/14 bg-[#faf9f5] px-3 py-1.5 text-xs font-semibold text-[#0d2b24] hover:border-emerald-700/40 hover:bg-emerald-50"
                        >
                          + {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5 space-y-4">
                  <div>
                    <label htmlFor="ed-title" className="block text-xs font-bold text-[#0d2b24] mb-1.5">
                      Judul Berita
                    </label>
                    <input
                      id="ed-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Tulis judul berita yang jelas dan informatif..."
                      className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-base font-bold text-[#0d2b24] placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
                    />
                  </div>

                  {!editingSlug && (
                    <div>
                      <label htmlFor="ed-slug" className="block text-[11px] font-semibold text-slate-500 mb-1">
                        URL Artikel (opsional, otomatis dari judul jika kosong)
                      </label>
                      <div className="flex items-center rounded-xl border border-[#0d2b24]/15 bg-[#faf9f5] px-3 py-2 text-xs">
                        <span className="font-mono text-slate-400 shrink-0">/berita?artikel=</span>
                        <input
                          id="ed-slug"
                          type="text"
                          value={customSlug}
                          onChange={(e) => setCustomSlug(e.target.value)}
                          placeholder="otomatis-dari-judul"
                          className="w-full bg-transparent pl-1 font-mono text-[#0d2b24] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="ed-cat" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                        Kategori
                      </label>
                      <select
                        id="ed-cat"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as NewsArticle["category"])}
                        className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 text-xs font-semibold text-[#0d2b24]"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="ed-date" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                        Tanggal Tampil
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          id="ed-date"
                          type="text"
                          value={dateDisplay}
                          onChange={(e) => setDateDisplay(e.target.value)}
                          className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-2.5 py-2 text-xs text-[#0d2b24]"
                        />
                        <input
                          type="date"
                          aria-label="Pilih tanggal kalender"
                          value={datePickerVal}
                          onChange={(e) => {
                            setDatePickerVal(e.target.value);
                            setDateDisplay(formatDateId(e.target.value));
                          }}
                          className="w-9 shrink-0 rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-1 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="ed-author" className="block text-xs font-semibold text-[#0d2b24] mb-1">
                        Penulis / Bidang
                      </label>
                      <input
                        id="ed-author"
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {AUTHOR_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAuthor(preset)}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-colors",
                          author === preset
                            ? "bg-[#0d2b24] text-white"
                            : "bg-[#faf9f5] text-slate-600 hover:bg-emerald-50"
                        )}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center justify-between gap-3 rounded-xl border border-amber-300/60 bg-amber-50/60 px-3.5 py-2.5 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Star size={16} weight="fill" className="text-amber-500" />
                      <div>
                        <p className="text-xs font-bold text-[#0d2b24]">Jadikan Berita Utama (Pin)</p>
                        <p className="text-[11px] text-slate-600">
                          Tampil paling atas &amp; jadi sorotan utama di halaman Beranda
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-4 w-4 accent-emerald-700"
                    />
                  </label>
                </div>

                {/* Native Label File Uploader + Gallery Presets + YouTube */}
                <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#0d2b24] flex items-center gap-1.5">
                      <ImageIcon size={16} className="text-emerald-700" />
                      <span>Foto Sampul &amp; Video YouTube</span>
                    </p>
                    {coverKb !== null && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-800">
                        Terkompresi ~{coverKb} KB
                      </span>
                    )}
                  </div>

                  <input
                    id="news-cover-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.currentTarget.value = "";
                      if (f) processCoverFile(f);
                    }}
                  />
                  <label
                    htmlFor="news-cover-file"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) processCoverFile(f);
                    }}
                    className={cn(
                      "block cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-colors",
                      dragActive
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-[#0d2b24]/18 bg-[#faf9f5] hover:border-emerald-700/50 hover:bg-emerald-50/40"
                    )}
                  >
                    <CloudArrowUp size={28} weight="light" className="mx-auto text-emerald-700" />
                    <p className="mt-2 text-xs font-bold text-[#0d2b24]">
                      {uploadingCover
                        ? "Sedang memproses & mengompresi foto..."
                        : "Klik untuk pilih foto atau seret gambar ke sini"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      JPG / PNG / WebP, otomatis diperkecil ke HD 1200px (~200 KB) agar Neon irit &amp; ngebut
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0d2b24] px-4 py-1.5 text-[11px] font-semibold text-white">
                      <ImageIcon size={13} weight="bold" />
                      <span>Pilih Foto dari Perangkat</span>
                    </span>
                  </label>

                  {coverError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                    >
                      {coverError}
                    </p>
                  )}

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Atau pilih cepat dari foto aset desa:
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {GALLERY_PRESETS.map((preset) => {
                        const picked = image === preset.src;
                        return (
                          <button
                            key={preset.src}
                            type="button"
                            onClick={() => {
                              setImage(preset.src);
                              setImageUrlInput("");
                            }}
                            className={cn(
                              "group relative overflow-hidden rounded-xl border text-left",
                              picked ? "border-emerald-600 ring-2 ring-emerald-500/40" : "border-[#0d2b24]/12"
                            )}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={preset.src}
                              alt={preset.label}
                              className="h-12 w-full object-cover"
                            />
                            <span className="block truncate bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#0d2b24]">
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#0d2b24]/8">
                    <div>
                      <label htmlFor="ed-img-url" className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Atau Tempel URL Gambar (opsional)
                      </label>
                      <input
                        id="ed-img-url"
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => {
                          setImageUrlInput(e.target.value);
                          if (e.target.value.startsWith("http")) setImage(e.target.value);
                        }}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ed-yt" className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Link Video YouTube (opsional, 0 MB DB)
                      </label>
                      <input
                        id="ed-yt"
                        type="url"
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        placeholder="https://youtu.be/... atau youtube.com/watch?v=..."
                        className="w-full rounded-xl border border-[#0d2b24]/18 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24]"
                      />
                      {youtubeUrl.trim() && (
                        <p
                          className={cn(
                            "mt-1 text-[10.5px] font-semibold flex items-center gap-1",
                            youtubeEmbed ? "text-emerald-700" : "text-red-700"
                          )}
                        >
                          {youtubeEmbed ? (
                            <>
                              <CheckCircle size={12} weight="fill" />
                              Video YouTube valid, otomatis tampil di artikel
                            </>
                          ) : (
                            "Format tautan YouTube belum valid"
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#0d2b24]/10 p-5 space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="ed-excerpt" className="text-xs font-bold text-[#0d2b24]">
                        Ringkasan Singkat (Tampil di Kartu Berita)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const firstPara = body.split(/\n+/).find((p) => p.trim())?.trim() || "";
                          if (firstPara) {
                            setExcerpt(
                              `${firstPara.slice(0, 155)}${firstPara.length > 155 ? "..." : ""}`
                            );
                          }
                        }}
                        className="text-[11px] font-semibold text-emerald-800 hover:underline"
                      >
                        Ambil dari Paragraf 1
                      </button>
                    </div>
                    <textarea
                      id="ed-excerpt"
                      rows={2}
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                      placeholder="1-2 kalimat ringkas yang menarik pembaca..."
                      className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3 py-2 text-xs text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label htmlFor="ed-body" className="text-xs font-bold text-[#0d2b24]">
                        Isi Berita Lengkap
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => appendSnippet("1. Poin penting pertama.\n2. Poin penting kedua.")}
                          className="rounded-lg border border-[#0d2b24]/14 bg-[#faf9f5] px-2 py-1 text-[10.5px] font-semibold text-slate-700 hover:bg-emerald-50"
                        >
                          + Daftar Poin
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            appendSnippet(
                              "Kepala Desa Kampung Baru, Bapak Roji, mengajak seluruh warga terus menjaga semangat gotong royong menuju Desa Kreatif yang Mandiri dan Sejahtera."
                            )
                          }
                          className="rounded-lg border border-[#0d2b24]/14 bg-[#faf9f5] px-2 py-1 text-[10.5px] font-semibold text-slate-700 hover:bg-emerald-50"
                        >
                          + Kutipan Kades
                        </button>
                        <button
                          type="button"
                          onClick={() => appendSnippet("Sumber dokumentasi: Pemerintah Desa Kampung Baru.")}
                          className="rounded-lg border border-[#0d2b24]/14 bg-[#faf9f5] px-2 py-1 text-[10.5px] font-semibold text-slate-700 hover:bg-emerald-50"
                        >
                          + Sumber
                        </button>
                      </div>
                    </div>
                    <textarea
                      id="ed-body"
                      rows={8}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder="Tulis isi lengkap berita di sini. Tekan Enter untuk memisahkan paragraf..."
                      className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-3 text-sm leading-relaxed text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="lg:sticky lg:top-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pratinjau Langsung
                    </p>
                    <div className="inline-flex rounded-full bg-white border border-[#0d2b24]/12 p-0.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setPreviewMode("card")}
                        className={cn(
                          "rounded-full px-3 py-1 transition-colors",
                          previewMode === "card" ? "bg-[#0d2b24] text-white" : "text-slate-600"
                        )}
                      >
                        Kartu Web
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode("article")}
                        className={cn(
                          "rounded-full px-3 py-1 transition-colors",
                          previewMode === "article" ? "bg-[#0d2b24] text-white" : "text-slate-600"
                        )}
                      >
                        Halaman Baca
                      </button>
                    </div>
                  </div>

                  {previewMode === "card" ? (
                    <div className="p-1.5 rounded-[1.75rem] bg-[#0d2b24]/[0.05] ring-1 ring-[#0d2b24]/10">
                      <div className="overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-white">
                        <div className="relative aspect-[16/9] w-full bg-[#0d2b24]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={image}
                            alt="Pratinjau cover"
                            className="h-full w-full object-cover"
                          />
                          {featured && (
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0d2b24]">
                              <Star size={11} weight="fill" />
                              Utama
                            </span>
                          )}
                        </div>
                        <div className="p-5 space-y-2">
                          <p className="text-xs font-semibold text-emerald-800">
                            {category} · {dateDisplay || "Hari ini"} · {estimatedReadMin} menit baca
                          </p>
                          <h4 className="text-lg font-bold tracking-tight text-[#0d2b24] leading-snug">
                            {title.trim() || "Judul Berita Anda Akan Tampil Di Sini"}
                          </h4>
                          <p className="text-xs leading-relaxed text-slate-600 line-clamp-3">
                            {excerpt.trim() ||
                              body.trim().slice(0, 150) ||
                              "Ringkasan singkat artikel akan muncul di bawah judul agar warga tertarik membaca."}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-3xl bg-white border border-[#0d2b24]/12 shadow-sm max-h-[60dvh] overflow-y-auto">
                      <div className="relative aspect-[16/9] w-full bg-[#0d2b24]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt="Pratinjau baca"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-5 space-y-3">
                        <p className="text-[11px] font-semibold text-emerald-800">
                          {category} · {dateDisplay} · {author}
                        </p>
                        <h4 className="text-xl font-bold tracking-tight text-[#0d2b24]">
                          {title.trim() || "Judul Berita"}
                        </h4>
                        {youtubeEmbed && (
                          <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                            <iframe
                              src={youtubeEmbed}
                              title="Preview video YouTube"
                              className="h-full w-full border-0"
                              allowFullScreen
                            />
                          </div>
                        )}
                        <div className="space-y-2.5 text-xs leading-relaxed text-slate-700">
                          {(body.trim()
                            ? body.split(/\n+/).filter((p) => p.trim())
                            : ["Isi lengkap berita akan tampil rapi per paragraf di sini."]
                          ).map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0d2b24]/10 bg-white px-5 sm:px-7 py-4">
              <div className="text-xs text-slate-500">
                Status saat ini:{" "}
                <strong className={status === "draft" ? "text-amber-700" : "text-emerald-800"}>
                  {status === "draft" ? "Draft" : "Terbit"}
                </strong>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setComposerOpen(false)}
                  className="rounded-full border border-[#0d2b24]/15 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#faf9f5]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setStatus("draft");
                    saveArticle("draft");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                >
                  <EyeSlash size={15} />
                  <span>Simpan Draft</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setStatus("published");
                    saveArticle("published");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 shadow-sm"
                >
                  <Globe size={15} weight="fill" />
                  <span>
                    {saving
                      ? "Menyimpan..."
                      : editingSlug
                      ? "Simpan & Terbitkan"
                      : "Publikasikan Sekarang"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
