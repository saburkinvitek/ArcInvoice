import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getInvoice, updateInvoiceRecord } from "@/lib/serverDb";
import { verifyUsdcSettlement } from "@/lib/settlementVerifier";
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
  const txHash = typeof body.txHash === "string" ? body.txHash.trim() : undefined;
  const payerWallet =
    typeof body.payerWallet === "string" ? body.payerWallet.trim() : undefined;
  const settlementMode =
    body.settlementMode === "ONCHAIN_TESTNET" || body.settlementMode === "MANUAL"
      ? body.settlementMode
      : undefined;

  if (!statuses.includes(status as InvoiceStatus)) {
    return NextResponse.json({ error: "Invalid invoice status." }, { status: 400 });
  }

  if (txHash && !/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
    return NextResponse.json({ error: "Invalid transaction hash." }, { status: 400 });
  }

  if (payerWallet && !/^0x[a-fA-F0-9]{40}$/.test(payerWallet)) {
    return NextResponse.json({ error: "Invalid payer wallet." }, { status: 400 });
  }

  const isWalletSettlement =
    status === "PAID" &&
    Boolean(txHash) &&
    Boolean(payerWallet) &&
    settlementMode === "ONCHAIN_TESTNET";

  if (!isWalletSettlement) {
    const adminError = await requireAdmin();
    if (adminError) return adminError;
  }

  if (isWalletSettlement) {
    const currentInvoice = await getInvoice(id);

    if (!currentInvoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    if (currentInvoice.status !== "APPROVED") {
      return NextResponse.json(
        { error: "Invoice is not approved for settlement." },
        { status: 409 },
      );
    }

    const verification = await verifyUsdcSettlement({
      invoice: currentInvoice,
      txHash: txHash as string,
      payerWallet: payerWallet as string,
    });

    if (!verification.ok) {
      return NextResponse.json({ error: verification.reason }, { status: 409 });
    }
  }

  const invoice = await updateInvoiceRecord(id, {
    status: status as InvoiceStatus,
    txHash,
    payerWallet,
    settlementMode,
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  return NextResponse.json({ invoice });
}
