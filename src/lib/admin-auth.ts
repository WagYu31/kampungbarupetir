import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "kpbaru_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

function getAdminConfig() {
  const username = (process.env.ADMIN_USERNAME || "rahmatullah").trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || "").trim();
  const secret =
    (process.env.ADMIN_SESSION_SECRET || "").trim() ||
    (password ? `kpbaru-session-${password}` : "kpbaru-dev-only-secret-change-in-prod");
  return { username, password, secret };
}

function signToken(payload: string, secret: string): string {
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(inputUser: string, inputPass: string): {
  ok: boolean;
  reason?: string;
} {
  const { username, password } = getAdminConfig();
  if (!password) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        reason: "ADMIN_PASSWORD belum diatur di Environment Variables server.",
      };
    }
    const devOk =
      inputUser.trim().toLowerCase() === username && inputPass.trim() === "kpbaru2026";
    return devOk
      ? { ok: true }
      : { ok: false, reason: "Username atau kata sandi salah (mode dev)." };
  }

  const userOk = timingSafeMatch(inputUser.trim().toLowerCase(), username);
  const passOk = timingSafeMatch(inputPass.trim(), password);
  if (!userOk || !passOk) {
    return { ok: false, reason: "Username atau kata sandi operator tidak sesuai." };
  }
  return { ok: true };
}

export async function createAdminSessionCookie(username: string): Promise<void> {
  const { secret } = getAdminConfig();
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = Buffer.from(JSON.stringify({ u: username, exp })).toString("base64url");
  const token = signToken(payload, secret);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const { secret } = getAdminConfig();
  const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  if (!timingSafeMatch(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      exp?: number;
    };
    return typeof decoded.exp === "number" && decoded.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}
