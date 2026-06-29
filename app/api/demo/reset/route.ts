import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { resetDatabase } from "@/lib/serverDb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const adminError = await requireAdmin();
  if (adminError) return adminError;

  const db = await resetDatabase();
  return NextResponse.json({
    ok: true,
    invoices: db.invoices.length,
    receipts: db.receipts.length,
  });
}
