import { generateInvoiceReview, getAiDecisionStatus } from "@/lib/mockReview";
import type { Invoice, InvoiceInput } from "@/lib/types";

export const demoInvoices: Invoice[] = [
  buildDemoInvoice({
    id: "demo-landing-redesign",
    vendorName: "Northstar Studio",
    vendorEmail: "billing@northstar.example",
    serviceDescription: "Landing page redesign",
    amountUSDC: 120,
    recipientWallet: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    network: "Arc Testnet",
    invoiceNote: "Homepage refresh for Arc launch campaign.",
    dueDate: "2026-07-05",
  }),
  buildDemoInvoice({
    id: "demo-audit-notes",
    vendorName: "Ledgerline Security",
    vendorEmail: "ops@ledgerline.example",
    serviceDescription: "Smart contract audit notes",
    amountUSDC: 300,
    recipientWallet: "0x98A1b2c3D4e5F678901234567890123456789012",
    network: "Arc Testnet",
    invoiceNote: "Initial pass notes; full report link still pending.",
    dueDate: "2026-07-08",
  }),
  buildDemoInvoice({
    id: "demo-community-banner",
    vendorName: "Signal Garden",
    vendorEmail: "pay@signalgarden.example",
    serviceDescription: "Community banner design for stablecoin payments launch",
    amountUSDC: 45,
    recipientWallet: "0x1111111111111111111111111111111111111111",
    network: "Arc Testnet",
    invoiceNote: "Final artwork delivered for community channels.",
    dueDate: "2026-07-02",
    supportingLink: "https://example.com/banner-review",
  }),
];

function buildDemoInvoice(input: InvoiceInput & { id: string }): Invoice {
  const { riskLevel, recommendation, review } = generateInvoiceReview(input);
  const createdAt = new Date("2026-06-24T12:00:00.000Z").toISOString();

  return {
    ...input,
    status: getAiDecisionStatus(recommendation),
    riskLevel,
    recommendation,
    review,
    createdAt,
    updatedAt: createdAt,
  };
}
