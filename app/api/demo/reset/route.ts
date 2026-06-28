import { NextResponse } from "next/server";
import { resetDatabase } from "@/lib/serverDb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const db = await resetDatabase();
  return NextResponse.json({
    ok: true,
    invoices: db.invoices.length,
    receipts: db.receipts.length,
  });
}
