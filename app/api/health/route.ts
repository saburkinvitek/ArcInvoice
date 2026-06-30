import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "arcinvoice",
    mode: process.env.NEXT_PUBLIC_MOCK_MODE === "false" ? "integration" : "mock",
    reviewMode: process.env.OPENAI_API_KEY ? "openai" : "rules_fallback",
    timestamp: new Date().toISOString(),
  });
}
