import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { buildArcscanTxUrl } from "@/lib/arc";
import { demoInvoices } from "@/lib/demoData";
import { createId } from "@/lib/ids";
import { generateInvoiceReview } from "@/lib/mockReview";
import type {
  Invoice,
  InvoiceInput,
  InvoiceStatus,
  PaymentReceipt,
} from "@/lib/types";

type Database = {
  invoices: Invoice[];
  receipts: PaymentReceipt[];
};

type InvoiceRecordUpdate = {
  status: InvoiceStatus;
  txHash?: string;
  payerWallet?: string;
  settlementMode?: Invoice["settlementMode"];
};

const dataFile =
  process.env.ARCINVOICE_DATA_FILE ??
  path.join(process.cwd(), ".data", "arcinvoice-db.json");

export async function listInvoices() {
  const db = await readDb();
  return db.invoices;
}

export async function getInvoice(id: string) {
  const db = await readDb();
  return db.invoices.find((invoice) => invoice.id === id);
}

export async function createInvoiceRecord(input: InvoiceInput) {
  const db = await readDb();
  const now = new Date().toISOString();
  const { riskLevel, recommendation, review } = generateInvoiceReview(input);
  const invoice: Invoice = {
    ...input,
    id: createId("invoice"),
    status: "PENDING_REVIEW",
    riskLevel,
    recommendation,
    review,
    createdAt: now,
    updatedAt: now,
  };

  db.invoices = [invoice, ...db.invoices];
  await writeDb(db);
  return invoice;
}

export async function updateInvoiceRecord(
  id: string,
  update: InvoiceStatus | InvoiceRecordUpdate,
) {
  const db = await readDb();
  let updatedInvoice: Invoice | undefined;
  const nextUpdate = typeof update === "string" ? { status: update } : update;

  db.invoices = db.invoices.map((invoice) => {
    if (invoice.id !== id) return invoice;

    const nextInvoice: Invoice = {
      ...invoice,
      status: nextUpdate.status,
      updatedAt: new Date().toISOString(),
      txHash: nextUpdate.txHash ?? invoice.txHash,
      payerWallet: nextUpdate.payerWallet ?? invoice.payerWallet,
      paidAt:
        nextUpdate.status === "PAID"
          ? invoice.paidAt ?? new Date().toISOString()
          : invoice.paidAt,
      settlementMode: nextUpdate.settlementMode ?? invoice.settlementMode,
    };

    updatedInvoice = nextInvoice;
    return nextInvoice;
  });

  if (!updatedInvoice) {
    return undefined;
  }

  if (updatedInvoice.txHash && nextUpdate.status === "PAID") {
    const receipt: PaymentReceipt = {
      id: `receipt-${updatedInvoice.id}`,
      invoiceId: updatedInvoice.id,
      vendorName: updatedInvoice.vendorName,
      amountUSDC: updatedInvoice.amountUSDC,
      txHash: updatedInvoice.txHash,
      explorerUrl: buildArcscanTxUrl(updatedInvoice.txHash),
      payerWallet: updatedInvoice.payerWallet,
      settlementMode: updatedInvoice.settlementMode,
      createdAt: new Date().toISOString(),
    };

    db.receipts = [
      receipt,
      ...db.receipts.filter((item) => item.invoiceId !== updatedInvoice?.id),
    ];
  }

  await writeDb(db);
  return updatedInvoice;
}

export async function listReceipts() {
  const db = await readDb();
  return db.receipts;
}

export async function resetDatabase() {
  const db: Database = {
    invoices: demoInvoices,
    receipts: [],
  };

  await writeDb(db);
  return db;
}

async function readDb(): Promise<Database> {
  try {
    const file = await readFile(dataFile, "utf8");
    const parsed = JSON.parse(file) as Partial<Database>;

    return {
      invoices: parsed.invoices?.length ? parsed.invoices : demoInvoices,
      receipts: parsed.receipts ?? [],
    };
  } catch {
    const db: Database = {
      invoices: demoInvoices,
      receipts: [],
    };
    await writeDb(db);
    return db;
  }
}

async function writeDb(db: Database) {
  await mkdir(path.dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(db, null, 2)}\n`, "utf8");
}
