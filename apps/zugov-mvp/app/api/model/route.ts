import { NextResponse } from "next/server";
import { checkModel } from "@/lib/llm/provider";

export const dynamic = "force-dynamic";

/** Whether the community's model is up, and its name. The internal endpoint address stays on the server. */
export async function GET() {
  const status = await checkModel();
  return NextResponse.json({ available: status.available, model: status.model, endpoint: "", detail: "" });
}
