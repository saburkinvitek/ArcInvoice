export type InvoiceStatus =
  | "PENDING_REVIEW"
  | "NEEDS_INFO"
  | "APPROVED"
  | "REJECTED"
  | "PAID";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type InvoiceRecommendation = "APPROVE" | "REQUEST_INFO" | "REJECT";

export type InvoiceReviewScores = {
  completeness: number;
  wallet: number;
  vendor: number;
  settlement: number;
  documentation: number;
};

export type InvoiceReview = {
  source?: "OPENAI" | "MOCK_RULES";
  model?: string;
  reviewedAt?: string;
  summary: string;
  completenessCheck: string[];
  walletRiskNotes: string[];
  missingInformation: string[];
  approvalRisks: string[];
  blockers?: string[];
  warnings?: string[];
  nextActions?: string[];
  scores?: InvoiceReviewScores;
  settlementInstruction?: string;
  recommendationReason: string;
  confidenceScore: number;
};

export type Invoice = {
  id: string;
  vendorName: string;
  vendorEmail?: string;
  serviceDescription: string;
  amountUSDC: number;
  recipientWallet: string;
  network: string;
  invoiceNote: string;
  dueDate: string;
  supportingLink?: string;
  status: InvoiceStatus;
  riskLevel: RiskLevel;
  recommendation: InvoiceRecommendation;
  review: InvoiceReview;
  txHash?: string;
  payerWallet?: string;
  paidAt?: string;
  settlementMode?: "ONCHAIN_TESTNET" | "MANUAL";
  receiptRegistryTxHash?: string;
  receiptRegistryAddress?: string;
  receiptRegistryRecordedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type InvoiceInput = {
  vendorName: string;
  vendorEmail?: string;
  serviceDescription: string;
  amountUSDC: number;
  recipientWallet: string;
  network: string;
  invoiceNote: string;
  dueDate: string;
  supportingLink?: string;
};

export type PaymentReceipt = {
  id: string;
  invoiceId: string;
  vendorName: string;
  amountUSDC: number;
  txHash: string;
  explorerUrl: string;
  payerWallet?: string;
  settlementMode?: "ONCHAIN_TESTNET" | "MANUAL";
  receiptRegistryTxHash?: string;
  receiptRegistryAddress?: string;
  receiptRegistryRecordedAt?: string;
  createdAt: string;
};

export type VendorProfile = {
  vendorName: string;
  totalInvoices: number;
  totalPaid: number;
  riskLevel: RiskLevel;
  paymentHistory: Invoice[];
  lastWalletUsed: string;
  usualWallet: string;
  walletCount: number;
  walletChanged: boolean;
  firstSeenAt: string;
  lastInvoiceAt: string;
  riskTrend: string;
};
