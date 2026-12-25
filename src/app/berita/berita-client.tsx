"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Eye,
  LinkSimple,
  MagnifyingGlass,
  PlayCircle,
  Star,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { DepthSpotlightCard, EASE_CINEMATIC } from "@/components/ui/motion-primitives";
import {
  incrementNewsViews,
  useKpBaruCms,
  type ManagedNewsArticle,
} from "@/lib/kpbaru-store";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { cn, extractYouTubeEmbedUrl } from "@/lib/utils";

const CATEGORIES = [
  "Semua",
  "Pengumuman",
  "Pembangunan",
  "Pemerintahan",
  "Ekonomi Desa",
  "Transparansi",
  "Lingkungan",
] as const;

export function BeritaListClient() {
  const cms = useKpBaruCms();
  const searchParams = useSearchParams();
  const reduced = Boolean(useReducedMotion());
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Semua");
  const [query, setQuery] = useState("");
  const [activeSlug, setActiveSlug] = useState<string | null>(searchParams.get("artikel"));
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const publishedNews = useMemo(
    () =>
      cms.news
        .filter((item) => item.status !== "draft")
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))),
    [cms.news]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedNews.filter((item) => {
      const catOk = category === "Semua" || item.category === category;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [publishedNews, category, query]);

  const activeArticle: ManagedNewsArticle | null = useMemo(
    () => publishedNews.find((a) => a.slug === activeSlug) || null,
    [publishedNews, activeSlug]
  );

  const activeYoutubeEmbed = activeArticle
    ? extractYouTubeEmbedUrl(activeArticle.youtubeUrl)
    : null;

  async function handleCopyArticleLink(slug: string) {
    const url = `${VILLAGE_PROFILE.siteUrl}/berita?artikel=${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 2500);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  }

  function handleShareWhatsApp(article: ManagedNewsArticle) {
    const url = `${VILLAGE_PROFILE.siteUrl}/berita?artikel=${article.slug}`;
    const msg = `*${article.title}*\n\n${article.excerpt}\n\nBaca selengkapnya di website resmi Desa Kampung Baru:\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  }

  useEffect(() => {
    if (activeSlug) {
      incrementNewsViews(activeSlug);
    }
  }, [activeSlug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveSlug(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section className="py-16 md:py-24 bg-[#faf9f5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[#0d2b24] text-white"
                      : "border border-[#0d2b24]/12 bg-white text-slate-700 hover:border-emerald-700/40"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="cari-berita" className="sr-only">
              Cari warta desa
            </label>
            <MagnifyingGlass
              size={16}
              weight="light"
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              id="cari-berita"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari berita atau pengumuman..."
              className="w-full rounded-full border border-[#0d2b24]/15 bg-white pl-10 pr-4 py-2.5 text-xs text-[#0d2b24] placeholder:text-slate-500 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#0d2b24]/10 bg-white p-12 text-center space-y-3">
            <p className="text-base font-bold text-[#0d2b24]">Belum ada warta yang cocok</p>
            <p className="text-sm text-slate-600">
              Coba ubah kata kunci pencarian atau pilih kategori Semua.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("Semua");
                setQuery("");
              }}
              className="rounded-full bg-[#0d2b24] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((article) => {
              const useNativeImg =
                article.image.startsWith("data:") || article.image.startsWith("http");
              const hasVideo = Boolean(extractYouTubeEmbedUrl(article.youtubeUrl));
              return (
                <button
                  key={article.slug}
                  type="button"
                  onClick={() => setActiveSlug(article.slug)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-[1.75rem]"
                >
                  <DepthSpotlightCard tilt={3} className="h-full" innerClassName="overflow-hidden">
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0d2b24]">
                      {useNativeImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={article.image}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
                        />
                      ) : (
                        <Image
                          src={article.image}
                          alt={article.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
                        />
                      )}
                      {(article.featured || hasVideo) && (
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          {article.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-[#0d2b24] shadow-sm">
                              <Star size={12} weight="fill" />
                              Berita Utama
                            </span>
                          )}
                          {hasVideo && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                              <PlayCircle size={12} weight="fill" />
                              Video
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="p-6 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <p className="font-semibold text-emerald-800">
                          {article.category} · {article.date}
                        </p>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                          <Eye size={13} weight="light" />
                          {article.views || 1}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold tracking-tight text-[#0d2b24] group-hover:text-emerald-800 transition-colors">
                        {article.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-slate-600">{article.excerpt}</p>
                    </div>
                  </DepthSpotlightCard>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeArticle && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reader-title"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveSlug(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2b24]/75 backdrop-blur-md p-4"
          >
            <motion.article
              initial={reduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-white shadow-2xl"
            >
              <div className="relative aspect-[16/9] w-full bg-[#0d2b24]">
                {activeArticle.image.startsWith("data:") ||
                activeArticle.image.startsWith("http") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeArticle.image}
                    alt={activeArticle.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={activeArticle.image}
                    alt={activeArticle.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 768px"
                    className="object-cover"
                  />
                )}
                <button
                  type="button"
                  onClick={() => setActiveSlug(null)}
                  aria-label="Tutup artikel"
                  className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#0d2b24]/80 text-white hover:bg-[#0d2b24] transition-colors"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>
              <div className="p-6 sm:p-9 space-y-5">
                <p className="text-xs font-semibold text-emerald-800">
                  {activeArticle.category} · {activeArticle.date} · {activeArticle.author} ·{" "}
                  {activeArticle.views || 1} pembaca
                </p>
                <h2 id="reader-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0d2b24]">
                  {activeArticle.title}
                </h2>
                {activeYoutubeEmbed && (
                  <div className="aspect-video w-full overflow-hidden rounded-2xl bg-[#0d2b24] shadow-md">
                    <iframe
                      src={activeYoutubeEmbed}
                      title={`Video ${activeArticle.title}`}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                <div className="space-y-4 text-base leading-relaxed text-slate-700 pt-1">
                  {activeArticle.content.map((para, idx) => (
                    <p key={`${activeArticle.slug}-${idx}`}>{para}</p>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#0d2b24]/10">
                  <span className="text-xs font-semibold text-slate-500">
                    Bagikan informasi ini kepada warga:
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(activeArticle)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
                    >
                      <WhatsappLogo size={15} weight="fill" />
                      <span>Bagikan ke WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyArticleLink(activeArticle.slug)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0d2b24]/15 bg-[#faf9f5] px-4 py-2 text-xs font-semibold text-[#0d2b24] hover:bg-emerald-50 transition-colors"
                    >
                      {copiedSlug === activeArticle.slug ? (
                        <>
                          <Check size={14} weight="bold" className="text-emerald-700" />
                          <span>Tautan Tersalin</span>
                        </>
                      ) : (
                        <>
                          <LinkSimple size={14} />
                          <span>Salin Tautan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
