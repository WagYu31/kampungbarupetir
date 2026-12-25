export const DEFAULT_LICENSE_EXPIRES_AT = "2027-12-25T23:59:59+07:00";
export const LICENSE_SUPPORT_WA = "085771593522";
export const LICENSE_SUPPORT_WA_DISPLAY = "0857-7159-3522";

export interface LicenseStatus {
  locked: boolean;
  expiresAt: string;
  expiresAtFormatted: string;
  daysLeft: number;
  warningSoon: boolean;
}

export function formatLicenseDateId(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "25 Desember 2027";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export function getLicenseStatus(
  nowMs: number = Date.now(),
  expiresAtIso: string = DEFAULT_LICENSE_EXPIRES_AT,
  forceLock: boolean = false
): LicenseStatus {
  const parsed = Date.parse(expiresAtIso);
  const validIso = Number.isNaN(parsed) ? DEFAULT_LICENSE_EXPIRES_AT : expiresAtIso;
  const expiryMs = Number.isNaN(parsed) ? Date.parse(DEFAULT_LICENSE_EXPIRES_AT) : parsed;
  const diffMs = expiryMs - nowMs;
  const daysLeft = Math.max(0, Math.ceil(diffMs / 86_400_000));
  const locked = forceLock || nowMs > expiryMs;

  return {
    locked,
    expiresAt: validIso,
    expiresAtFormatted: formatLicenseDateId(validIso),
    daysLeft,
    warningSoon: !locked && daysLeft <= 30,
  };
}

export function getServerLicenseStatus(): LicenseStatus {
  const envExpiry = process.env.LICENSE_EXPIRES_AT?.trim() || DEFAULT_LICENSE_EXPIRES_AT;
  const forceLock = process.env.LICENSE_FORCE_LOCK?.trim().toLowerCase() === "true";
  return getLicenseStatus(Date.now(), envExpiry, forceLock);
}
