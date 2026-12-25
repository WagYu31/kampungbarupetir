import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  createAdminSessionCookie,
  isAdminAuthenticated,
  isAdminPasswordConfigured,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { isNeonConfigured } from "@/lib/neon";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    storageMode: isNeonConfigured() ? "neon" : "local",
    passwordConfigured: isAdminPasswordConfigured(),
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { username?: string; password?: string };
    const username = String(body.username || "").trim();
    const password = String(body.password || "").trim();

    const check = verifyAdminCredentials(username, password);
    if (!check.ok) {
      return NextResponse.json({ ok: false, error: check.reason }, { status: 401 });
    }

    await createAdminSessionCookie(username);
    return NextResponse.json({
      ok: true,
      storageMode: isNeonConfigured() ? "neon" : "local",
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Permintaan login tidak valid." }, { status: 400 });
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
