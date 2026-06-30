import type { Invoice, RiskLevel, VendorProfile } from "@/lib/types";

export function buildVendorProfiles(invoices: Invoice[]): VendorProfile[] {
  const vendors = new Map<string, Invoice[]>();

  invoices.forEach((invoice) => {
    const list = vendors.get(invoice.vendorName) ?? [];
    list.push(invoice);
    vendors.set(invoice.vendorName, list);
  });

  return Array.from(vendors.entries())
    .map(([vendorName, paymentHistory]) => {
      const paidInvoices = paymentHistory.filter((invoice) => invoice.status === "PAID");
      const riskLevel: RiskLevel = paymentHistory.some((invoice) => invoice.riskLevel === "HIGH")
        ? "HIGH"
        : paymentHistory.some((invoice) => invoice.riskLevel === "MEDIUM")
          ? "MEDIUM"
          : "LOW";
      const wallets = Array.from(
        new Set(paymentHistory.map((invoice) => invoice.recipientWallet).filter(Boolean)),
      );
      const sortedHistory = [...paymentHistory].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      const firstSeenAt = sortedHistory.at(-1)?.createdAt ?? "";
      const lastInvoiceAt = sortedHistory[0]?.createdAt ?? "";

      return {
        vendorName,
        totalInvoices: paymentHistory.length,
        totalPaid: paidInvoices.reduce((sum, invoice) => sum + invoice.amountUSDC, 0),
        riskLevel,
        paymentHistory: sortedHistory,
        lastWalletUsed: sortedHistory[0]?.recipientWallet ?? "",
        usualWallet: getMostUsedWallet(paymentHistory),
        walletCount: wallets.length,
        walletChanged: wallets.length > 1,
        firstSeenAt,
        lastInvoiceAt,
        riskTrend: buildRiskTrend(paymentHistory, wallets.length),
      };
    })
    .sort((a, b) => b.totalInvoices - a.totalInvoices);
}

function getMostUsedWallet(invoices: Invoice[]) {
  const counts = new Map<string, number>();

  invoices.forEach((invoice) => {
    if (!invoice.recipientWallet) return;
    counts.set(invoice.recipientWallet, (counts.get(invoice.recipientWallet) ?? 0) + 1);
  });

  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

function buildRiskTrend(invoices: Invoice[], walletCount: number) {
  if (invoices.some((invoice) => invoice.riskLevel === "HIGH")) {
    return "Needs attention";
  }

  if (walletCount > 1) {
    return "Wallet changed";
  }

  if (invoices.every((invoice) => invoice.recommendation === "APPROVE")) {
    return "Stable approvals";
  }

  return "Mixed review history";
}
