import { NextResponse } from "next/server";
import { emailSignInEnabled, googleClient } from "@/lib/auth/config";

export const dynamic = "force-dynamic";

/** Which sign-in methods this deployment has configured, so the page only offers what works. */
export async function GET() {
  return NextResponse.json({ email: emailSignInEnabled(), google: googleClient() !== null });
}
