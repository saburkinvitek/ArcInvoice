"use client";

import { buildArcscanTxUrl } from "@/lib/arc";
import { demoInvoices } from "@/lib/demoData";
import { createId } from "@/lib/ids";
import { generateInvoiceReview, getAiDecisionStatus } from "@/lib/mockReview";
import type {
  Invoice,
  InvoiceInput,
  InvoiceStatus,
  PaymentReceipt,
} from "@/lib/types";

const INVOICES_KEY = "arcinvoice.invoices.v1";
const RECEIPTS_KEY = "arcinvoice.receipts.v1";

class ProtectedActionError extends Error {}

export async function loadInvoices() {
  try {
    const response = await fetch("/api/invoices", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to load invoices.");
    const data = await response.json() as { invoices: Invoice[] };
    saveLocalInvoices(data.invoices);
    return data.invoices;
  } catch {
    return loadLocalInvoices();
  }
}

export async function loadInvoice(id: string) {
  try {
    const response = await fetch(`/api/invoices/${id}`, { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to load invoice.");
    const data = await response.json() as { invoice: Invoice };
    return data.invoice;
  } catch {
    return loadLocalInvoices().find((invoice) => invoice.id === id);
  }
}

export async function createInvoice(input: InvoiceInput) {
  try {
    const response = await fetch("/api/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) throw new Error("Failed to create invoice.");
    const data = await response.json() as { invoice: Invoice };
    saveLocalInvoices([data.invoice, ...loadLocalInvoices().filter((item) => item.id !== data.invoice.id)]);
    return data.invoice;
  } catch {
    return createLocalInvoice(input);
  }
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus) {
  try {
    const response = await fetch(`/api/invoices/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 503) {
        throw new ProtectedActionError("Admin login required.");
      }
      throw new Error(await readApiError(response, "Failed to update invoice."));
    }
    const data = await response.json() as { invoice: Invoice };
    saveLocalInvoices(
      loadLocalInvoices().map((invoice) =>
        invoice.id === data.invoice.id ? data.invoice : invoice,
      ),
    );
    return data.invoice;
  } catch (error) {
    if (error instanceof ProtectedActionError) {
      throw error;
    }

    return updateLocalInvoiceStatus(id, status);
  }
}

export async function settleInvoice(
  id: string,
  settlement: {
    txHash: string;
    payerWallet?: string;
    settlementMode: Invoice["settlementMode"];
  },
) {
  try {
    const response = await fetch(`/api/invoices/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        status: "PAID",
        txHash: settlement.txHash,
        payerWallet: settlement.payerWallet,
        settlementMode: settlement.settlementMode,
      }),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 503) {
        throw new ProtectedActionError("Admin login required.");
      }
      throw new Error(await readApiError(response, "Failed to settle invoice."));
    }
    const data = await response.json() as { invoice: Invoice };
    saveLocalInvoices(
      loadLocalInvoices().map((invoice) =>
        invoice.id === data.invoice.id ? data.invoice : invoice,
      ),
    );
    return data.invoice;
  } catch (error) {
    if (error instanceof ProtectedActionError) {
      throw error;
    }

    return settleLocalInvoice(id, settlement);
  }
}

export async function loadReceipts() {
  try {
    const response = await fetch("/api/receipts", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to load receipts.");
    const data = await response.json() as { receipts: PaymentReceipt[] };
    saveLocalReceipts(data.receipts);
    return data.receipts;
  } catch {
    return loadLocalReceipts();
  }
}

function loadLocalInvoices() {
  if (typeof window === "undefined") return demoInvoices;

  const stored = window.localStorage.getItem(INVOICES_KEY);
  if (!stored) {
    saveLocalInvoices(demoInvoices);
    return demoInvoices;
  }

  try {
    return JSON.parse(stored) as Invoice[];
  } catch {
    saveLocalInvoices(demoInvoices);
    return demoInvoices;
  }
}

function saveLocalInvoices(invoices: Invoice[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
}

function createLocalInvoice(input: InvoiceInput) {
  const now = new Date().toISOString();
  const { riskLevel, recommendation, review } = generateInvoiceReview(input);
  const invoice: Invoice = {
    ...input,
    id: createId(),
    status: getAiDecisionStatus(recommendation),
    riskLevel,
    recommendation,
    review,
    createdAt: now,
    updatedAt: now,
  };

  saveLocalInvoices([invoice, ...loadLocalInvoices()]);
  return invoice;
}

function updateLocalInvoiceStatus(id: string, status: InvoiceStatus) {
  let updatedInvoice: Invoice | undefined;
  const updatedInvoices = loadLocalInvoices().map((invoice) => {
    if (invoice.id !== id) return invoice;

    const nextInvoice: Invoice = {
      ...invoice,
      status,
      updatedAt: new Date().toISOString(),
    };

    updatedInvoice = nextInvoice;
    return nextInvoice;
  });

  saveLocalInvoices(updatedInvoices);

  return updatedInvoice;
}

function settleLocalInvoice(
  id: string,
  settlement: {
    txHash: string;
    payerWallet?: string;
    settlementMode: Invoice["settlementMode"];
  },
) {
  let updatedInvoice: Invoice | undefined;
  const paidAt = new Date().toISOString();
  const updatedInvoices = loadLocalInvoices().map((invoice) => {
    if (invoice.id !== id) return invoice;

    const nextInvoice: Invoice = {
      ...invoice,
      status: "PAID",
      txHash: settlement.txHash,
      payerWallet: settlement.payerWallet,
      settlementMode: settlement.settlementMode,
      paidAt,
      updatedAt: paidAt,
    };

    updatedInvoice = nextInvoice;
    return nextInvoice;
  });

  saveLocalInvoices(updatedInvoices);

  if (updatedInvoice) {
    upsertLocalReceipt(updatedInvoice);
  }

  return updatedInvoice;
}

function loadLocalReceipts() {
  if (typeof window === "undefined") return [] as PaymentReceipt[];

  const stored = window.localStorage.getItem(RECEIPTS_KEY);
  if (!stored) return [];

  try {
    return JSON.parse(stored) as PaymentReceipt[];
  } catch {
    return [];
  }
}

function saveLocalReceipts(receipts: PaymentReceipt[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts));
}

async function readApiError(response: Response, fallback: string) {
  try {
    const data = await response.json() as { error?: string };
    return data.error ?? fallback;
  } catch {
    return fallback;
  }
}

function upsertLocalReceipt(invoice: Invoice) {
  if (!invoice.txHash) return;

  const receipt: PaymentReceipt = {
    id: `receipt-${invoice.id}`,
    invoiceId: invoice.id,
    vendorName: invoice.vendorName,
    amountUSDC: invoice.amountUSDC,
    txHash: invoice.txHash,
    explorerUrl: buildArcscanTxUrl(invoice.txHash),
    payerWallet: invoice.payerWallet,
    settlementMode: invoice.settlementMode,
    receiptRegistryTxHash: invoice.receiptRegistryTxHash,
    receiptRegistryAddress: invoice.receiptRegistryAddress,
    receiptRegistryRecordedAt: invoice.receiptRegistryRecordedAt,
    createdAt: new Date().toISOString(),
  };

  saveLocalReceipts([
    receipt,
    ...loadLocalReceipts().filter((item) => item.invoiceId !== invoice.id),
  ]);
}
