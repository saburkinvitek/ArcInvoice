"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { InvoiceReview } from "@/components/invoices/InvoiceReview";
import { PaymentDecisionPanel } from "@/components/invoices/PaymentDecisionPanel";
import { WalletCheckCard } from "@/components/invoices/WalletCheckCard";
import { PageHeader } from "@/components/PageHeader";
import { RiskBadge } from "@/components/RiskBadge";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { linkButtonClassName } from "@/components/ui/button";
import { loadInvoice } from "@/lib/storage";
import type { Invoice } from "@/lib/types";
import { formatDate, formatUSDC } from "@/lib/utils";

export default function InvoiceDetailsPage() {
  const params = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    loadInvoice(params.id)
      .then((item) => {
        if (active) setInvoice(item ?? null);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  if (!loaded) {
    return <div className="shell py-10 text-sm text-slate-600">Loading invoice...</div>;
  }

  if (!invoice) {
    return (
      <div className="shell py-10">
        <EmptyState
          title="Invoice not found"
          description="The invoice may have been removed from the demo backend. Return to the queue to continue with the seeded invoices."
        />
        <Link href="/invoices" className={linkButtonClassName("secondary", "mt-5")}>
          <ArrowLeft size={18} aria-hidden />
          Back to invoices
        </Link>
      </div>
    );
  }

  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="Invoice details"
        title={invoice.vendorName}
        description="Review the invoice data, AI-style risk analysis, recipient wallet check, and payment decision controls."
        actions={
          <>
            <Link href={`/pay/${invoice.id}`} className={linkButtonClassName("primary")}>
              Public invoice link
              <ExternalLink size={16} aria-hidden />
            </Link>
            <Link href="/invoices" className={linkButtonClassName("secondary")}>
              <ArrowLeft size={18} aria-hidden />
              Back to invoices
            </Link>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={invoice.status} />
                <RiskBadge risk={invoice.riskLevel} />
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <Detail label="Amount" value={formatUSDC(invoice.amountUSDC)} />
                <Detail label="Network" value={invoice.network || "Missing"} />
                <Detail label="Due date" value={formatDate(invoice.dueDate)} />
                <Detail label="Created" value={formatDate(invoice.createdAt)} />
                <Detail label="Vendor email" value={invoice.vendorEmail ?? "Not provided"} />
                <Detail label="Recommendation" value={invoice.recommendation.replace("_", " ")} />
              </div>

              <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Service description
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {invoice.serviceDescription}
                </p>
              </div>

              <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Invoice note
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {invoice.invoiceNote || "No note provided."}
                </p>
              </div>

              {invoice.supportingLink ? (
                <a
                  href={invoice.supportingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700"
                >
                  Supporting link
                  <ExternalLink size={14} aria-hidden />
                </a>
              ) : null}

              <div className="rounded-lg border border-sky-100 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Public invoice URL
                </p>
                <Link
                  href={`/pay/${invoice.id}`}
                  className="mt-2 inline-flex items-center gap-2 break-all text-sm font-semibold text-sky-700"
                >
                  {`/pay/${invoice.id}`}
                  <ExternalLink size={14} aria-hidden />
                </Link>
              </div>
            </CardContent>
          </Card>

          <InvoiceReview invoice={invoice} />
        </div>

        <div className="space-y-6">
          <WalletCheckCard invoice={invoice} />
          <PaymentDecisionPanel invoice={invoice} onChange={setInvoice} />
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-950">{value}</p>
    </div>
  );
}
