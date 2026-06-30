"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { RegistryOverviewCard } from "@/components/registry/RegistryOverviewCard";
import { StatusBadge } from "@/components/StatusBadge";
import { TxLink } from "@/components/TxLink";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { loadInvoices, loadReceipts } from "@/lib/storage";
import type { Invoice, PaymentReceipt } from "@/lib/types";
import { formatDate, formatUSDC } from "@/lib/utils";

export default function DashboardPage() {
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

  const recentDecisions = useMemo(
    () =>
      [...invoices]
        .filter((invoice) => invoice.status !== "PENDING_REVIEW")
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
        .slice(0, 5),
    [invoices],
  );
  const anchoredReceipts = useMemo(
    () => receipts.filter((receipt) => receipt.receiptRegistryTxHash).length,
    [receipts],
  );

  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="USDC dashboard"
        title="Payment review and settlement history"
        description="Track pending USDC, approved spend, paid invoices, high-risk work, recent decisions, and Arcscan-ready receipts."
      />

      <DashboardStats invoices={invoices} />

      <div className="mt-6">
        <RegistryOverviewCard anchoredReceipts={anchoredReceipts} compact />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-slate-950">Recent decisions</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentDecisions.length > 0 ? (
              recentDecisions.map((invoice) => (
                <Link
                  key={invoice.id}
                  href={`/invoices/${invoice.id}`}
                  className="flex items-center justify-between gap-4 rounded-lg border border-sky-100 bg-sky-50/50 p-4 transition hover:bg-sky-50"
                >
                  <div>
                    <p className="font-semibold text-slate-950">{invoice.vendorName}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {formatUSDC(invoice.amountUSDC)} · {formatDate(invoice.updatedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={invoice.status} />
                    <ArrowRight size={16} className="text-slate-500" aria-hidden />
                  </div>
                </Link>
              ))
            ) : (
              <EmptyState
                title="No decisions yet"
                description="Approve, reject, request info, or mark an invoice as paid to populate this feed."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-slate-950">Recent payment receipts</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {receipts.length > 0 ? (
              receipts.slice(0, 5).map((receipt) => (
                <div
                  key={receipt.id}
                  className="rounded-lg border border-sky-100 bg-sky-50/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-950">{receipt.vendorName}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {formatUSDC(receipt.amountUSDC)} · {formatDate(receipt.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <TxLink txHash={receipt.txHash} label="Verify payment" />
                      {receipt.receiptRegistryTxHash ? (
                        <TxLink
                          txHash={receipt.receiptRegistryTxHash}
                          label="Verify registry"
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="No verified receipts"
                description="Settle an approved invoice to create a verified payment receipt."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
