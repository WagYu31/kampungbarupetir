import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getStaticDefaultState,
  incrementNewsViewsNeon,
  insertSuratLogNeon,
  isNeonConfigured,
  loadCmsStateFromNeon,
  type SuratRequestLog,
} from "@/lib/neon";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isNeonConfigured()) {
    return NextResponse.json(getStaticDefaultState());
  }

  try {
    const authed = await isAdminAuthenticated();
    const state = await loadCmsStateFromNeon(authed);
    return NextResponse.json(state);
  } catch (err) {
    console.error("[GET /api/cms]", err);
    return NextResponse.json(
      { error: "Gagal memuat data dari Neon Postgres." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!isNeonConfigured()) {
    return NextResponse.json({ ok: true, storageMode: "local" });
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      slug?: string;
      entry?: Omit<SuratRequestLog, "id" | "status" | "createdAt">;
    };

    if (body.action === "increment_views") {
      const slug = String(body.slug || "").trim();
      if (!slug || slug.length > 160) {
        return NextResponse.json({ error: "Slug tidak valid." }, { status: 400 });
      }
      const views = await incrementNewsViewsNeon(slug);
      return NextResponse.json({ ok: true, views });
    }

    if (body.action === "submit_surat" && body.entry) {
      const e = body.entry;
      const nama = String(e.nama || "").trim().slice(0, 120);
      const nik = String(e.nik || "").replace(/\D/g, "").slice(0, 16);
      const rtrw = String(e.rtrw || "").trim().slice(0, 140);
      const phone = String(e.phone || "").trim().slice(0, 32);
      const suratCode = String(e.suratCode || "").trim().slice(0, 24);
      const suratName = String(e.suratName || "").trim().slice(0, 100);
      const suratId = String(e.suratId || "").trim().slice(0, 40);
      const details = String(e.details || "").trim().slice(0, 500);

      if (!nama || nik.length !== 16 || !rtrw || !phone || !suratName) {
        return NextResponse.json({ error: "Data permohonan surat tidak lengkap." }, { status: 400 });
      }

      const id = `KPB-${Date.now().toString(36).toUpperCase()}`;
      const createdAt = new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }).format(new Date());

      const record: SuratRequestLog = {
        id,
        suratId,
        suratCode,
        suratName,
        nama,
        nik,
        rtrw,
        phone,
        details,
        status: "Menunggu",
        createdAt,
      };
      await insertSuratLogNeon(record);
      return NextResponse.json({ ok: true, id });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("[POST /api/cms]", err);
    return NextResponse.json({ error: "Gagal menyimpan data ke Neon." }, { status: 500 });
  }
}
