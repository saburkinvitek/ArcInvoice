import { NextResponse } from "next/server";
import { createInvoiceRecord, listInvoices } from "@/lib/serverDb";
import type { InvoiceInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ invoices: await listInvoices() });
}

export async function POST(request: Request) {
  const input = normalizeInvoiceInput(await request.json());
  const validationError = validateInvoiceInput(input);

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const invoice = await createInvoiceRecord(input);
  return NextResponse.json({ invoice }, { status: 201 });
}

function normalizeInvoiceInput(value: unknown): InvoiceInput {
  const record = value && typeof value === "object" ? value as Record<string, unknown> : {};

  return {
    vendorName: toStringValue(record.vendorName),
    vendorEmail: optionalString(record.vendorEmail),
    serviceDescription: toStringValue(record.serviceDescription),
    amountUSDC: Number(record.amountUSDC),
    recipientWallet: toStringValue(record.recipientWallet),
    network: toStringValue(record.network),
    invoiceNote: toStringValue(record.invoiceNote),
    dueDate: toStringValue(record.dueDate),
    supportingLink: optionalString(record.supportingLink),
  };
}

function validateInvoiceInput(input: InvoiceInput) {
  if (!input.vendorName) return "Vendor name is required.";
  if (!input.serviceDescription) return "Service description is required.";
  if (!Number.isFinite(input.amountUSDC) || input.amountUSDC <= 0) {
    return "Requested amount must be greater than zero.";
  }
  if (!input.recipientWallet) return "Recipient wallet is required.";
  if (!input.network) return "USDC network is required.";
  return undefined;
}

function toStringValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function optionalString(value: unknown) {
  const text = toStringValue(value);
  return text || undefined;
}
