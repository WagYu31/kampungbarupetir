import { NextResponse } from "next/server";
import { getServerLicenseStatus } from "@/lib/license";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getServerLicenseStatus(), {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
