import { NextResponse } from "next/server";
import { sessionAddress } from "@/lib/auth/server-session";

export const dynamic = "force-dynamic";

/** The address this browser's session belongs to, or null. The page asks once on load. */
export async function GET() {
  return NextResponse.json({ address: await sessionAddress() });
}
