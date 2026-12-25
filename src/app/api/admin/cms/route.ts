import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getServerLicenseStatus, LICENSE_SUPPORT_WA_DISPLAY } from "@/lib/license";
import {
  deleteNewsNeon,
  deleteSuratNeon,
  isNeonConfigured,
  loadCmsStateFromNeon,
  patchNewsFlagsNeon,
  resetAllNeonData,
  saveSettingNeon,
  updateSuratStatusNeon,
  upsertNewsNeon,
  type ManagedApbdes,
  type ManagedNewsArticle,
  type ManagedOfficial,
  type ManagedPotensi,
  type ManagedProfileStats,
  type SuratRequestLog,
} from "@/lib/neon";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Akses ditolak. Silakan login admin." }, { status: 401 });
  }

  if (getServerLicenseStatus().locked) {
    return NextResponse.json(
      {
        error: `Masa aktif layanan tahunan telah berakhir. Hubungi ${LICENSE_SUPPORT_WA_DISPLAY} untuk perpanjangan.`,
      },
      { status: 402 }
    );
  }

  if (!isNeonConfigured()) {
    return NextResponse.json({ ok: true, storageMode: "local" });
  }

  try {
    const body = (await req.json()) as {
      action: string;
      article?: ManagedNewsArticle;
      isNew?: boolean;
      slug?: string;
      officials?: ManagedOfficial[];
      apbdes?: ManagedApbdes;
      profile?: ManagedProfileStats;
      potensi?: ManagedPotensi;
      id?: string;
      status?: SuratRequestLog["status"];
      newsStatus?: "published" | "draft";
      featured?: boolean;
    };

    switch (body.action) {
      case "save_news":
        if (!body.article?.slug || !body.article?.title) {
          return NextResponse.json({ error: "Data berita tidak lengkap." }, { status: 400 });
        }
        await upsertNewsNeon(body.article, Boolean(body.isNew));
        break;
      case "patch_news_flags":
        if (!body.slug) return NextResponse.json({ error: "Slug kosong." }, { status: 400 });
        await patchNewsFlagsNeon(body.slug, {
          status: body.newsStatus,
          featured: body.featured,
        });
        break;
      case "delete_news":
        if (!body.slug) return NextResponse.json({ error: "Slug kosong." }, { status: 400 });
        await deleteNewsNeon(body.slug);
        break;
      case "save_officials":
        if (!Array.isArray(body.officials)) {
          return NextResponse.json({ error: "Data SOTK tidak valid." }, { status: 400 });
        }
        await saveSettingNeon("officials", body.officials);
        break;
      case "save_apbdes":
        if (!body.apbdes) return NextResponse.json({ error: "Data APBDes kosong." }, { status: 400 });
        await saveSettingNeon("apbdes", body.apbdes);
        break;
      case "save_profile_potensi":
        if (body.profile) await saveSettingNeon("profile", body.profile);
        if (body.potensi) await saveSettingNeon("potensi", body.potensi);
        break;
      case "update_surat_status":
        if (!body.id || !body.status) {
          return NextResponse.json({ error: "ID atau status surat tidak valid." }, { status: 400 });
        }
        await updateSuratStatusNeon(body.id, body.status);
        break;
      case "delete_surat":
        if (!body.id) return NextResponse.json({ error: "ID surat kosong." }, { status: 400 });
        await deleteSuratNeon(body.id);
        break;
      case "reset_defaults":
        await resetAllNeonData();
        break;
      default:
        return NextResponse.json({ error: "Aksi admin tidak dikenali." }, { status: 400 });
    }

    const state = await loadCmsStateFromNeon(true);
    return NextResponse.json({ ok: true, state });
  } catch (err) {
    console.error("[POST /api/admin/cms]", err);
    return NextResponse.json({ error: "Gagal menyimpan perubahan ke Neon." }, { status: 500 });
  }
}
