import { neon } from "@neondatabase/serverless";
import {
  APBDES_2026,
  INITIAL_NEWS,
  OFFICIALS_SOTK,
  POTENSI_DATA,
  VILLAGE_PROFILE,
  type NewsArticle,
  type OfficialItem,
} from "@/lib/kpbaru-data";

export interface ManagedNewsArticle extends NewsArticle {
  views: number;
}

export type ManagedOfficial = OfficialItem;

export interface ManagedApbdes {
  year: number;
  pendapatan: number;
  belanja: number;
  penerimaanPembiayaan: number;
  pengeluaranPembiayaan: number;
  balihoImage?: string;
}

export interface ManagedPotensi {
  mainTitle: string;
  manager: string;
  whatsapp: string;
  whatsappDisplay: string;
  description: string;
}

export interface ManagedProfileStats {
  population: number;
  households: number;
  male: number;
  female: number;
  areaHa: number;
  rt: number;
  rw: number;
  motto: string;
  vision: string;
}

export interface SuratRequestLog {
  id: string;
  suratId: string;
  suratCode: string;
  suratName: string;
  nama: string;
  nik: string;
  rtrw: string;
  phone: string;
  details: string;
  status: "Menunggu" | "Diproses" | "Selesai";
  createdAt: string;
}

export interface KpBaruCmsState {
  seedVersion?: number;
  storageMode?: "neon" | "local";
  news: ManagedNewsArticle[];
  officials: ManagedOfficial[];
  apbdes: ManagedApbdes;
  potensi: ManagedPotensi;
  profile: ManagedProfileStats;
  suratLogs: SuratRequestLog[];
}

export function isNeonConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function getSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error("DATABASE_URL belum diatur.");
  return neon(url);
}

let schemaReadyPromise: Promise<void> | null = null;

/**
 * Isolated `kpbaru_*` table prefix keeps Desa Kampung Baru cleanly separated
 * even if hosted inside a shared Neon Postgres project.
 */
export async function ensureKpBaruSchema(): Promise<void> {
  if (!isNeonConfigured()) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS kpbaru_cms_settings (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS kpbaru_news (
          slug TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          date TEXT NOT NULL,
          read_time TEXT NOT NULL,
          author TEXT NOT NULL,
          image TEXT NOT NULL,
          excerpt TEXT NOT NULL,
          content JSONB NOT NULL,
          views INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'published',
          featured BOOLEAN NOT NULL DEFAULT FALSE,
          youtube_url TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE kpbaru_news ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published'`;
      await sql`ALTER TABLE kpbaru_news ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE kpbaru_news ADD COLUMN IF NOT EXISTS youtube_url TEXT`;
      await sql`
        CREATE TABLE IF NOT EXISTS kpbaru_surat_logs (
          id TEXT PRIMARY KEY,
          surat_id TEXT NOT NULL,
          surat_code TEXT NOT NULL,
          surat_name TEXT NOT NULL,
          nama TEXT NOT NULL,
          nik TEXT NOT NULL,
          rtrw TEXT NOT NULL,
          phone TEXT NOT NULL,
          details TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'Menunggu',
          created_at TEXT NOT NULL,
          created_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      const seeded = await sql`
        SELECT key FROM kpbaru_cms_settings WHERE key = 'seeded_v1' LIMIT 1
      `;
      if (seeded.length === 0) {
        await seedDefaultsToNeon();
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

export function getStaticDefaultState(): KpBaruCmsState {
  return {
    storageMode: isNeonConfigured() ? "neon" : "local",
    news: INITIAL_NEWS.map((item) => ({ ...item, views: 1 })),
    officials: OFFICIALS_SOTK.map((item) => ({ ...item })),
    apbdes: {
      year: APBDES_2026.year,
      pendapatan: APBDES_2026.pendapatan,
      belanja: APBDES_2026.belanja,
      penerimaanPembiayaan: APBDES_2026.penerimaanPembiayaan,
      pengeluaranPembiayaan: APBDES_2026.pengeluaranPembiayaan,
      balihoImage: undefined,
    },
    potensi: {
      mainTitle: POTENSI_DATA.mainTitle,
      manager: POTENSI_DATA.manager,
      whatsapp: POTENSI_DATA.whatsapp,
      whatsappDisplay: POTENSI_DATA.whatsappDisplay,
      description: POTENSI_DATA.description,
    },
    profile: {
      population: VILLAGE_PROFILE.stats.population,
      households: VILLAGE_PROFILE.stats.households,
      male: VILLAGE_PROFILE.stats.male,
      female: VILLAGE_PROFILE.stats.female,
      areaHa: VILLAGE_PROFILE.stats.areaHa,
      rt: VILLAGE_PROFILE.stats.rt,
      rw: VILLAGE_PROFILE.stats.rw,
      motto: VILLAGE_PROFILE.motto,
      vision: VILLAGE_PROFILE.vision,
    },
    suratLogs: [],
  };
}

export async function seedDefaultsToNeon(): Promise<void> {
  const sql = getSql();
  const defaults = getStaticDefaultState();

  await sql`
    INSERT INTO kpbaru_cms_settings (key, value)
    VALUES
      ('officials', ${JSON.stringify(defaults.officials)}::jsonb),
      ('apbdes', ${JSON.stringify(defaults.apbdes)}::jsonb),
      ('potensi', ${JSON.stringify(defaults.potensi)}::jsonb),
      ('profile', ${JSON.stringify(defaults.profile)}::jsonb),
      ('seeded_v1', '{"ok":true}'::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;

  for (let i = 0; i < defaults.news.length; i++) {
    const n = defaults.news[i];
    await sql`
      INSERT INTO kpbaru_news (
        slug, title, category, date, read_time, author, image, excerpt, content, views, sort_order, status, featured
      ) VALUES (
        ${n.slug}, ${n.title}, ${n.category}, ${n.date}, ${n.readTime},
        ${n.author}, ${n.image}, ${n.excerpt}, ${JSON.stringify(n.content)}::jsonb,
        ${n.views}, ${i}, ${n.status || "published"}, ${Boolean(n.featured)}
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }
}

export async function resetAllNeonData(): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  await sql`DELETE FROM kpbaru_news`;
  await sql`DELETE FROM kpbaru_surat_logs`;
  await sql`DELETE FROM kpbaru_cms_settings`;
  await seedDefaultsToNeon();
}

export async function loadCmsStateFromNeon(includeAdminData: boolean): Promise<KpBaruCmsState> {
  await ensureKpBaruSchema();
  const sql = getSql();
  const defaults = getStaticDefaultState();

  const [settingsRows, newsRows, suratRows] = await Promise.all([
    sql`SELECT key, value FROM kpbaru_cms_settings WHERE key IN ('officials', 'apbdes', 'potensi', 'profile')`,
    includeAdminData
      ? sql`
          SELECT slug, title, category, date, read_time, author, image, excerpt, content, views, status, featured, youtube_url
          FROM kpbaru_news
          ORDER BY featured DESC, sort_order ASC, created_at DESC
        `
      : sql`
          SELECT slug, title, category, date, read_time, author, image, excerpt, content, views, status, featured, youtube_url
          FROM kpbaru_news
          WHERE status = 'published'
          ORDER BY featured DESC, sort_order ASC, created_at DESC
        `,
    includeAdminData
      ? sql`
          SELECT id, surat_id, surat_code, surat_name, nama, nik, rtrw, phone, details, status, created_at
          FROM kpbaru_surat_logs
          ORDER BY created_ts DESC
          LIMIT 250
        `
      : Promise.resolve([]),
  ]);

  const map = new Map<string, unknown>();
  for (const row of settingsRows) {
    map.set(String(row.key), row.value);
  }

  const news: ManagedNewsArticle[] = newsRows.map((r) => ({
    slug: String(r.slug),
    title: String(r.title),
    category: r.category as NewsArticle["category"],
    date: String(r.date),
    readTime: String(r.read_time),
    author: String(r.author),
    image: String(r.image),
    excerpt: String(r.excerpt),
    content: Array.isArray(r.content) ? r.content.map(String) : [],
    views: Number(r.views) || 1,
    status: r.status === "draft" ? "draft" : "published",
    featured: Boolean(r.featured),
    youtubeUrl: r.youtube_url ? String(r.youtube_url) : undefined,
  }));

  const suratLogs: SuratRequestLog[] = suratRows.map((r) => ({
    id: String(r.id),
    suratId: String(r.surat_id),
    suratCode: String(r.surat_code),
    suratName: String(r.surat_name),
    nama: String(r.nama),
    nik: String(r.nik),
    rtrw: String(r.rtrw),
    phone: String(r.phone),
    details: String(r.details || ""),
    status: (r.status as SuratRequestLog["status"]) || "Menunggu",
    createdAt: String(r.created_at),
  }));

  const rawOfficials = (map.get("officials") as ManagedOfficial[]) ?? defaults.officials;
  const seedOfficialById = new Map(defaults.officials.map((o) => [o.id, o]));
  const officials: ManagedOfficial[] = rawOfficials.map((o) => {
    const seed = seedOfficialById.get(o.id);
    return seed ? { ...seed, ...o } : o;
  });

  return {
    storageMode: "neon",
    news,
    officials,
    apbdes: (map.get("apbdes") as ManagedApbdes) ?? defaults.apbdes,
    potensi: (map.get("potensi") as ManagedPotensi) ?? defaults.potensi,
    profile: (map.get("profile") as ManagedProfileStats) ?? defaults.profile,
    suratLogs,
  };
}

export async function incrementNewsViewsNeon(slug: string): Promise<number | null> {
  await ensureKpBaruSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE kpbaru_news
    SET views = views + 1
    WHERE slug = ${slug}
    RETURNING views
  `;
  return rows[0] ? Number(rows[0].views) : null;
}

export async function insertSuratLogNeon(entry: SuratRequestLog): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  await sql`
    INSERT INTO kpbaru_surat_logs (
      id, surat_id, surat_code, surat_name, nama, nik, rtrw, phone, details, status, created_at
    ) VALUES (
      ${entry.id}, ${entry.suratId}, ${entry.suratCode}, ${entry.suratName},
      ${entry.nama}, ${entry.nik}, ${entry.rtrw}, ${entry.phone},
      ${entry.details}, ${entry.status}, ${entry.createdAt}
    )
  `;
}

export async function upsertNewsNeon(article: ManagedNewsArticle, isNew: boolean): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  const status = article.status === "draft" ? "draft" : "published";
  const featured = Boolean(article.featured);
  const youtubeUrl = article.youtubeUrl?.trim() || null;

  if (featured) {
    await sql`UPDATE kpbaru_news SET featured = FALSE WHERE slug <> ${article.slug}`;
  }

  if (isNew) {
    const minRow = await sql`SELECT COALESCE(MIN(sort_order), 0) AS min_order FROM kpbaru_news`;
    const nextOrder = Number(minRow[0]?.min_order ?? 0) - 1;
    await sql`
      INSERT INTO kpbaru_news (
        slug, title, category, date, read_time, author, image, excerpt, content, views, sort_order, status, featured, youtube_url
      ) VALUES (
        ${article.slug}, ${article.title}, ${article.category}, ${article.date},
        ${article.readTime}, ${article.author}, ${article.image}, ${article.excerpt},
        ${JSON.stringify(article.content)}::jsonb, ${article.views || 1}, ${nextOrder},
        ${status}, ${featured}, ${youtubeUrl}
      )
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        category = EXCLUDED.category,
        date = EXCLUDED.date,
        read_time = EXCLUDED.read_time,
        author = EXCLUDED.author,
        image = EXCLUDED.image,
        excerpt = EXCLUDED.excerpt,
        content = EXCLUDED.content,
        status = EXCLUDED.status,
        featured = EXCLUDED.featured,
        youtube_url = EXCLUDED.youtube_url,
        updated_at = NOW()
    `;
  } else {
    await sql`
      UPDATE kpbaru_news
      SET
        title = ${article.title},
        category = ${article.category},
        date = ${article.date},
        read_time = ${article.readTime},
        author = ${article.author},
        image = ${article.image},
        excerpt = ${article.excerpt},
        content = ${JSON.stringify(article.content)}::jsonb,
        status = ${status},
        featured = ${featured},
        youtube_url = ${youtubeUrl},
        updated_at = NOW()
      WHERE slug = ${article.slug}
    `;
  }
}

export async function patchNewsFlagsNeon(
  slug: string,
  patch: { status?: "published" | "draft"; featured?: boolean }
): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  if (patch.featured === true) {
    await sql`UPDATE kpbaru_news SET featured = FALSE WHERE slug <> ${slug}`;
    await sql`UPDATE kpbaru_news SET featured = TRUE, updated_at = NOW() WHERE slug = ${slug}`;
  } else if (patch.featured === false) {
    await sql`UPDATE kpbaru_news SET featured = FALSE, updated_at = NOW() WHERE slug = ${slug}`;
  }
  if (patch.status) {
    await sql`UPDATE kpbaru_news SET status = ${patch.status}, updated_at = NOW() WHERE slug = ${slug}`;
  }
}

export async function deleteNewsNeon(slug: string): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  await sql`DELETE FROM kpbaru_news WHERE slug = ${slug}`;
}

export async function saveSettingNeon(
  key: "officials" | "apbdes" | "potensi" | "profile",
  value: unknown
): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  await sql`
    INSERT INTO kpbaru_cms_settings (key, value, updated_at)
    VALUES (${key}, ${JSON.stringify(value)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;
}

export async function updateSuratStatusNeon(
  id: string,
  status: SuratRequestLog["status"]
): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  await sql`UPDATE kpbaru_surat_logs SET status = ${status} WHERE id = ${id}`;
}

export async function deleteSuratNeon(id: string): Promise<void> {
  await ensureKpBaruSchema();
  const sql = getSql();
  await sql`DELETE FROM kpbaru_surat_logs WHERE id = ${id}`;
}
