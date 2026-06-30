import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { buildArcscanTxUrl } from "@/lib/arc";
import { demoInvoices } from "@/lib/demoData";
import { createId } from "@/lib/ids";
import { getAiDecisionStatus } from "@/lib/mockReview";
import { generateInvoiceReviewWithFallback } from "@/lib/openaiReview";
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

type SqliteDatabase = {
  exec: (sql: string) => void;
  prepare: (sql: string) => {
    all: (...params: unknown[]) => unknown[];
    get: (...params: unknown[]) => unknown;
    run: (...params: unknown[]) => unknown;
  };
};

type SqliteModule = {
  DatabaseSync: new (filename: string) => SqliteDatabase;
};

type InvoiceRecordUpdate = {
  status: InvoiceStatus;
  txHash?: string;
  payerWallet?: string;
  settlementMode?: Invoice["settlementMode"];
  receiptRegistryTxHash?: string;
  receiptRegistryAddress?: string;
  receiptRegistryRecordedAt?: string;
};

type InvoiceRow = {
  id: string;
  vendor_name: string;
  vendor_email: string | null;
  service_description: string;
  amount_usdc: number;
  recipient_wallet: string;
  network: string;
  invoice_note: string;
  due_date: string;
  supporting_link: string | null;
  status: InvoiceStatus;
  risk_level: Invoice["riskLevel"];
  recommendation: Invoice["recommendation"];
  review_json: string;
  tx_hash: string | null;
  payer_wallet: string | null;
  paid_at: string | null;
  settlement_mode: Invoice["settlementMode"] | null;
  receipt_registry_tx_hash: string | null;
  receipt_registry_address: string | null;
  receipt_registry_recorded_at: string | null;
  created_at: string;
  updated_at: string;
};

type ReceiptRow = {
  id: string;
  invoice_id: string;
  vendor_name: string;
  amount_usdc: number;
  tx_hash: string;
  explorer_url: string;
  payer_wallet: string | null;
  settlement_mode: Invoice["settlementMode"] | null;
  receipt_registry_tx_hash: string | null;
  receipt_registry_address: string | null;
  receipt_registry_recorded_at: string | null;
  created_at: string;
};

declare global {
  // eslint-disable-next-line no-var
  var __arcinvoiceDb: SqliteDatabase | undefined;
  // eslint-disable-next-line no-var
  var __arcinvoiceSqliteUnavailable: boolean | undefined;
}

const legacyJsonFile =
  process.env.ARCINVOICE_DATA_FILE ??
  path.join(process.cwd(), ".data", "arcinvoice-db.json");

const sqliteFile =
  process.env.ARCINVOICE_SQLITE_FILE ??
  legacyJsonFile.replace(/\.json$/i, ".sqlite");

export async function listInvoices() {
  const db = await readDb();
  return db.invoices;
}

export async function getInvoice(id: string) {
  const db = await readDb();
  return db.invoices.find((invoice) => invoice.id === id);
}

export async function createInvoiceRecord(input: InvoiceInput) {
  if (!canUseSqlite()) {
    const db = await readJsonDb();
    const now = new Date().toISOString();
    const { riskLevel, recommendation, review } =
      await generateInvoiceReviewWithFallback(input);
    const invoice: Invoice = {
      ...input,
      id: createId("invoice"),
      status: getAiDecisionStatus(recommendation),
      riskLevel,
      recommendation,
      review,
      createdAt: now,
      updatedAt: now,
    };

    db.invoices = [invoice, ...db.invoices];
    await writeJsonDb(db);
    return invoice;
  }

  const now = new Date().toISOString();
  const { riskLevel, recommendation, review } =
    await generateInvoiceReviewWithFallback(input);
  const invoice: Invoice = {
    ...input,
    id: createId("invoice"),
    status: getAiDecisionStatus(recommendation),
    riskLevel,
    recommendation,
    review,
    createdAt: now,
    updatedAt: now,
  };

  insertInvoice(getDb(), invoice);
  return invoice;
}

export async function updateInvoiceRecord(
  id: string,
  update: InvoiceStatus | InvoiceRecordUpdate,
) {
  if (!canUseSqlite()) {
    return updateJsonInvoiceRecord(id, update);
  }

  const db = getDb();
  const invoice = selectInvoice(db, id);

  if (!invoice) {
    return undefined;
  }

  const nextUpdate = typeof update === "string" ? { status: update } : update;
  const now = new Date().toISOString();
  const updatedInvoice: Invoice = {
    ...invoice,
    status: nextUpdate.status,
    updatedAt: now,
    txHash: nextUpdate.txHash ?? invoice.txHash,
    payerWallet: nextUpdate.payerWallet ?? invoice.payerWallet,
    paidAt:
      nextUpdate.status === "PAID"
        ? invoice.paidAt ?? now
        : invoice.paidAt,
    settlementMode: nextUpdate.settlementMode ?? invoice.settlementMode,
    receiptRegistryTxHash:
      nextUpdate.receiptRegistryTxHash ?? invoice.receiptRegistryTxHash,
    receiptRegistryAddress:
      nextUpdate.receiptRegistryAddress ?? invoice.receiptRegistryAddress,
    receiptRegistryRecordedAt:
      nextUpdate.receiptRegistryRecordedAt ?? invoice.receiptRegistryRecordedAt,
  };

  insertInvoice(db, updatedInvoice);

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
      receiptRegistryTxHash: updatedInvoice.receiptRegistryTxHash,
      receiptRegistryAddress: updatedInvoice.receiptRegistryAddress,
      receiptRegistryRecordedAt: updatedInvoice.receiptRegistryRecordedAt,
      createdAt: now,
    };

    insertReceipt(db, receipt);
  }

  return updatedInvoice;
}

export async function listReceipts() {
  const db = await readDb();
  return db.receipts;
}

export async function resetDatabase() {
  if (!canUseSqlite()) {
    const db = {
      invoices: demoInvoices,
      receipts: [],
    };
    await writeJsonDb(db);
    return db;
  }

  const db = getDb();
  db.exec("DELETE FROM receipts; DELETE FROM invoices;");
  demoInvoices.forEach((invoice) => insertInvoice(db, invoice));

  return {
    invoices: demoInvoices,
    receipts: [],
  };
}

async function readDb(): Promise<Database> {
  if (!canUseSqlite()) {
    return readJsonDb();
  }

  const db = getDb();
  return {
    invoices: selectInvoices(db),
    receipts: selectReceipts(db),
  };
}

function getDb() {
  if (globalThis.__arcinvoiceDb) {
    return globalThis.__arcinvoiceDb;
  }

  mkdirSync(path.dirname(sqliteFile), { recursive: true });
  const shouldMigrate = !existsSync(sqliteFile);
  const sqlite = loadSqliteModule();

  if (!sqlite) {
    globalThis.__arcinvoiceSqliteUnavailable = true;
    throw new Error("SQLite is unavailable in this Node runtime.");
  }

  const db = new sqlite.DatabaseSync(sqliteFile);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  createSchema(db);
  globalThis.__arcinvoiceDb = db;

  if (shouldMigrate && selectInvoices(db).length === 0) {
    migrateInitialData(db);
  }

  return db;
}

function createSchema(db: SqliteDatabase) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      vendor_name TEXT NOT NULL,
      vendor_email TEXT,
      service_description TEXT NOT NULL,
      amount_usdc REAL NOT NULL,
      recipient_wallet TEXT NOT NULL,
      network TEXT NOT NULL,
      invoice_note TEXT NOT NULL,
      due_date TEXT NOT NULL,
      supporting_link TEXT,
      status TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      recommendation TEXT NOT NULL,
      review_json TEXT NOT NULL,
      tx_hash TEXT,
      payer_wallet TEXT,
      paid_at TEXT,
      settlement_mode TEXT,
      receipt_registry_tx_hash TEXT,
      receipt_registry_address TEXT,
      receipt_registry_recorded_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS receipts (
      id TEXT PRIMARY KEY,
      invoice_id TEXT NOT NULL,
      vendor_name TEXT NOT NULL,
      amount_usdc REAL NOT NULL,
      tx_hash TEXT NOT NULL,
      explorer_url TEXT NOT NULL,
      payer_wallet TEXT,
      settlement_mode TEXT,
      receipt_registry_tx_hash TEXT,
      receipt_registry_address TEXT,
      receipt_registry_recorded_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS invoices_created_at_idx ON invoices(created_at DESC);
    CREATE INDEX IF NOT EXISTS receipts_created_at_idx ON receipts(created_at DESC);
  `);

  ensureColumn(db, "invoices", "receipt_registry_tx_hash", "TEXT");
  ensureColumn(db, "invoices", "receipt_registry_address", "TEXT");
  ensureColumn(db, "invoices", "receipt_registry_recorded_at", "TEXT");
  ensureColumn(db, "receipts", "receipt_registry_tx_hash", "TEXT");
  ensureColumn(db, "receipts", "receipt_registry_address", "TEXT");
  ensureColumn(db, "receipts", "receipt_registry_recorded_at", "TEXT");
}

function migrateInitialData(db: SqliteDatabase) {
  const legacy = readLegacyJson();
  const invoices = legacy.invoices.length ? legacy.invoices : demoInvoices;

  invoices.forEach((invoice) => insertInvoice(db, invoice));
  legacy.receipts.forEach((receipt) => insertReceipt(db, receipt));
}

function readLegacyJson(): Database {
  try {
    const file = readFileSync(legacyJsonFile, "utf8");
    const parsed = JSON.parse(file) as Partial<Database>;

    return {
      invoices: parsed.invoices ?? [],
      receipts: parsed.receipts ?? [],
    };
  } catch {
    return {
      invoices: demoInvoices,
      receipts: [],
    };
  }
}

function selectInvoices(db: SqliteDatabase) {
  const rows = db
    .prepare("SELECT * FROM invoices ORDER BY created_at DESC")
    .all() as InvoiceRow[];
  return rows.map(rowToInvoice);
}

function selectInvoice(db: SqliteDatabase, id: string) {
  const row = db
    .prepare("SELECT * FROM invoices WHERE id = ?")
    .get(id) as InvoiceRow | undefined;
  return row ? rowToInvoice(row) : undefined;
}

function selectReceipts(db: SqliteDatabase) {
  const rows = db
    .prepare("SELECT * FROM receipts ORDER BY created_at DESC")
    .all() as ReceiptRow[];
  return rows.map(rowToReceipt);
}

function insertInvoice(db: SqliteDatabase, invoice: Invoice) {
  db.prepare(`
    INSERT OR REPLACE INTO invoices (
      id,
      vendor_name,
      vendor_email,
      service_description,
      amount_usdc,
      recipient_wallet,
      network,
      invoice_note,
      due_date,
      supporting_link,
      status,
      risk_level,
      recommendation,
      review_json,
      tx_hash,
      payer_wallet,
      paid_at,
      settlement_mode,
      receipt_registry_tx_hash,
      receipt_registry_address,
      receipt_registry_recorded_at,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    invoice.id,
    invoice.vendorName,
    invoice.vendorEmail ?? null,
    invoice.serviceDescription,
    invoice.amountUSDC,
    invoice.recipientWallet,
    invoice.network,
    invoice.invoiceNote,
    invoice.dueDate,
    invoice.supportingLink ?? null,
    invoice.status,
    invoice.riskLevel,
    invoice.recommendation,
    JSON.stringify(invoice.review),
    invoice.txHash ?? null,
    invoice.payerWallet ?? null,
    invoice.paidAt ?? null,
    invoice.settlementMode ?? null,
    invoice.receiptRegistryTxHash ?? null,
    invoice.receiptRegistryAddress ?? null,
    invoice.receiptRegistryRecordedAt ?? null,
    invoice.createdAt,
    invoice.updatedAt,
  );
}

function insertReceipt(db: SqliteDatabase, receipt: PaymentReceipt) {
  db.prepare(`
    INSERT OR REPLACE INTO receipts (
      id,
      invoice_id,
      vendor_name,
      amount_usdc,
      tx_hash,
      explorer_url,
      payer_wallet,
      settlement_mode,
      receipt_registry_tx_hash,
      receipt_registry_address,
      receipt_registry_recorded_at,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    receipt.id,
    receipt.invoiceId,
    receipt.vendorName,
    receipt.amountUSDC,
    receipt.txHash,
    receipt.explorerUrl,
    receipt.payerWallet ?? null,
    receipt.settlementMode ?? null,
    receipt.receiptRegistryTxHash ?? null,
    receipt.receiptRegistryAddress ?? null,
    receipt.receiptRegistryRecordedAt ?? null,
    receipt.createdAt,
  );
}

function rowToInvoice(row: InvoiceRow): Invoice {
  return {
    id: row.id,
    vendorName: row.vendor_name,
    vendorEmail: row.vendor_email ?? undefined,
    serviceDescription: row.service_description,
    amountUSDC: row.amount_usdc,
    recipientWallet: row.recipient_wallet,
    network: row.network,
    invoiceNote: row.invoice_note,
    dueDate: row.due_date,
    supportingLink: row.supporting_link ?? undefined,
    status: row.status,
    riskLevel: row.risk_level,
    recommendation: row.recommendation,
    review: JSON.parse(row.review_json) as Invoice["review"],
    txHash: row.tx_hash ?? undefined,
    payerWallet: row.payer_wallet ?? undefined,
    paidAt: row.paid_at ?? undefined,
    settlementMode: row.settlement_mode ?? undefined,
    receiptRegistryTxHash: row.receipt_registry_tx_hash ?? undefined,
    receiptRegistryAddress: row.receipt_registry_address ?? undefined,
    receiptRegistryRecordedAt: row.receipt_registry_recorded_at ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToReceipt(row: ReceiptRow): PaymentReceipt {
  return {
    id: row.id,
    invoiceId: row.invoice_id,
    vendorName: row.vendor_name,
    amountUSDC: row.amount_usdc,
    txHash: row.tx_hash,
    explorerUrl: row.explorer_url,
    payerWallet: row.payer_wallet ?? undefined,
    settlementMode: row.settlement_mode ?? undefined,
    receiptRegistryTxHash: row.receipt_registry_tx_hash ?? undefined,
    receiptRegistryAddress: row.receipt_registry_address ?? undefined,
    receiptRegistryRecordedAt: row.receipt_registry_recorded_at ?? undefined,
    createdAt: row.created_at,
  };
}

function ensureColumn(
  db: SqliteDatabase,
  table: "invoices" | "receipts",
  column: string,
  definition: string,
) {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  } catch {
    // Existing SQLite files may already have the column.
  }
}

function canUseSqlite() {
  return Boolean(loadSqliteModule());
}

function loadSqliteModule() {
  if (globalThis.__arcinvoiceSqliteUnavailable) {
    return undefined;
  }

  try {
    const runtimeRequire = eval("require") as NodeRequire;
    return runtimeRequire("node:sqlite") as SqliteModule;
  } catch {
    globalThis.__arcinvoiceSqliteUnavailable = true;
    return undefined;
  }
}

async function updateJsonInvoiceRecord(
  id: string,
  update: InvoiceStatus | InvoiceRecordUpdate,
) {
  const db = await readJsonDb();
  const nextUpdate = typeof update === "string" ? { status: update } : update;
  const now = new Date().toISOString();
  let updatedInvoice: Invoice | undefined;

  db.invoices = db.invoices.map((invoice) => {
    if (invoice.id !== id) return invoice;

    const nextInvoice: Invoice = {
      ...invoice,
      status: nextUpdate.status,
      updatedAt: now,
      txHash: nextUpdate.txHash ?? invoice.txHash,
      payerWallet: nextUpdate.payerWallet ?? invoice.payerWallet,
      paidAt:
        nextUpdate.status === "PAID"
          ? invoice.paidAt ?? now
          : invoice.paidAt,
      settlementMode: nextUpdate.settlementMode ?? invoice.settlementMode,
      receiptRegistryTxHash:
        nextUpdate.receiptRegistryTxHash ?? invoice.receiptRegistryTxHash,
      receiptRegistryAddress:
        nextUpdate.receiptRegistryAddress ?? invoice.receiptRegistryAddress,
      receiptRegistryRecordedAt:
        nextUpdate.receiptRegistryRecordedAt ?? invoice.receiptRegistryRecordedAt,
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
      receiptRegistryTxHash: updatedInvoice.receiptRegistryTxHash,
      receiptRegistryAddress: updatedInvoice.receiptRegistryAddress,
      receiptRegistryRecordedAt: updatedInvoice.receiptRegistryRecordedAt,
      createdAt: now,
    };

    db.receipts = [
      receipt,
      ...db.receipts.filter((item) => item.invoiceId !== updatedInvoice?.id),
    ];
  }

  await writeJsonDb(db);
  return updatedInvoice;
}

async function readJsonDb(): Promise<Database> {
  const legacy = readLegacyJson();
  return {
    invoices: legacy.invoices.length ? legacy.invoices : demoInvoices,
    receipts: legacy.receipts,
  };
}

async function writeJsonDb(db: Database) {
  mkdirSync(path.dirname(legacyJsonFile), { recursive: true });
  await writeFile(legacyJsonFile, `${JSON.stringify(db, null, 2)}\n`, "utf8");
}
