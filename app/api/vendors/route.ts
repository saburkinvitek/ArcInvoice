import { NextResponse } from "next/server";
import { listInvoices } from "@/lib/serverDb";
import { buildVendorProfiles } from "@/lib/vendors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const invoices = await listInvoices();
  return NextResponse.json({ vendors: buildVendorProfiles(invoices) });
}
