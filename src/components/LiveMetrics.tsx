"use client";

import { useEffect, useMemo, useState } from "react";
import { loadInvoices, loadReceipts } from "@/lib/storage";
import type { Invoice, PaymentReceipt } from "@/lib/types";

export function LiveMetrics() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);

  useEffect(() => {
    let active = true;

    Promise.all([loadInvoices(), loadReceipts()]).then(([invoiceItems, receiptItems]) => {
      if (!active) return;
      setInvoices(invoiceItems);
      setReceipts(receiptItems);
    });

    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const pendingUSDC = invoices
      .filter((invoice) => ["PENDING_REVIEW", "NEEDS_INFO"].includes(invoice.status))
      .reduce((sum, invoice) => sum + invoice.amountUSDC, 0);
    const approvalActions = invoices.filter((invoice) => invoice.status !== "PENDING_REVIEW").length;

    return [
      ["Invoices Reviewed", invoices.length.toString()],
      ["USDC Pending", pendingUSDC.toLocaleString()],
      ["Wallet Checks", invoices.length.toString()],
      ["Receipts Created", receipts.length.toString()],
      ["Risk Events", invoices.filter((invoice) => invoice.riskLevel !== "LOW").length.toString()],
      ["Approval Actions", approvalActions.toString()],
    ];
  }, [invoices, receipts]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {metrics.map(([label, value]) => (
        <div
          key={label}
          className="min-w-0 rounded-lg border border-sky-100 bg-white/82 p-4 shadow-sm"
        >
          <p className="break-anywhere text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
        </div>
      ))}
    </div>
  );
}
