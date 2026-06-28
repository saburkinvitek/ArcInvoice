import { NextResponse } from "next/server";
import { getInvoice, updateInvoiceRecord } from "@/lib/serverDb";
import type { InvoiceStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const statuses: InvoiceStatus[] = [
  "PENDING_REVIEW",
  "NEEDS_INFO",
  "APPROVED",
  "REJECTED",
  "PAID",
];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const invoice = await getInvoice(id);

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  return NextResponse.json({ invoice });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const status = typeof body.status === "string" ? body.status : "";

  if (!statuses.includes(status as InvoiceStatus)) {
    return NextResponse.json({ error: "Invalid invoice status." }, { status: 400 });
  }

  const invoice = await updateInvoiceRecord(id, status as InvoiceStatus);

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  return NextResponse.json({ invoice });
}
