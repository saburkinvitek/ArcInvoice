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

      return {
        vendorName,
        totalInvoices: paymentHistory.length,
        totalPaid: paidInvoices.reduce((sum, invoice) => sum + invoice.amountUSDC, 0),
        riskLevel,
        paymentHistory,
        lastWalletUsed: paymentHistory[0]?.recipientWallet ?? "",
      };
    })
    .sort((a, b) => b.totalInvoices - a.totalInvoices);
}
