import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck, WalletCards } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { InvoiceSettlementChecklist } from "@/components/invoices/InvoiceSettlementChecklist";
import { InvoiceTimeline } from "@/components/invoices/InvoiceTimeline";
import { RiskBadge } from "@/components/RiskBadge";
import { StatusBadge } from "@/components/StatusBadge";
import { TxLink } from "@/components/TxLink";
import { linkButtonClassName } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getInvoice } from "@/lib/serverDb";
import { formatDate, formatUSDC, shortAddress } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const invoice = await getInvoice(id);

  return {
    title: invoice
      ? `${invoice.vendorName} invoice | ArcInvoice`
      : "Invoice not found | ArcInvoice",
    description: invoice
      ? `${formatUSDC(invoice.amountUSDC)} payment review for ${invoice.vendorName}.`
      : "ArcInvoice public payment review.",
  };
}

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await getInvoice(id);

  if (!invoice) {
    return (
      <div className="shell py-10">
        <EmptyState
          title="Public invoice not found"
          description="This payment review may have been removed or reset from the demo backend."
        />
        <Link href="/" className={linkButtonClassName("secondary", "mt-5")}>
          <ArrowLeft size={18} aria-hidden />
          Back to ArcInvoice
        </Link>
      </div>
    );
  }

  return (
    <div className="shell py-10">
      <div className="mb-8 flex flex-col gap-4 border-b border-sky-100 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">
            Public invoice status
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-normal text-slate-950 md:text-5xl">
            {invoice.vendorName}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Shareable status for a submitted USDC invoice. This page shows the AI
            settlement decision, wallet context, and payment receipt when settled.
          </p>
        </div>
        <Link href={`/invoices/${invoice.id}`} className={linkButtonClassName("secondary")}>
          Open full review
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={invoice.status} />
              <RiskBadge risk={invoice.riskLevel} />
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Amount" value={formatUSDC(invoice.amountUSDC)} />
              <Detail label="Network" value={invoice.network || "Missing"} />
              <Detail label="Due date" value={formatDate(invoice.dueDate)} />
              <Detail label="Created" value={formatDate(invoice.createdAt)} />
            </div>

            <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Recipient wallet
              </p>
              <p className="mt-2 break-all text-sm font-semibold text-slate-950">
                {invoice.recipientWallet}
              </p>
            </div>

            {invoice.txHash ? (
              <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-4">
                <p className="mb-3 text-sm font-semibold text-emerald-800">
                    Verified settlement receipt
                </p>
                <div className="space-y-3">
                  <div>
                    <p className="mb-2 text-xs uppercase tracking-[0.18em] text-emerald-700">
                      USDC payment tx
                    </p>
                    <TxLink txHash={invoice.txHash} label="Verify payment on Arcscan" />
                  </div>
                  {invoice.receiptRegistryTxHash ? (
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-[0.18em] text-emerald-700">
                        On-chain receipt registry tx
                      </p>
                      <TxLink
                        txHash={invoice.receiptRegistryTxHash}
                        label="Verify registry anchor"
                      />
                    </div>
                  ) : null}
                </div>
                {invoice.payerWallet ? (
                  <p className="mt-3 text-xs text-emerald-800">
                    Paid by {shortAddress(invoice.payerWallet)}
                    {invoice.paidAt ? ` on ${formatDate(invoice.paidAt)}` : ""}
                  </p>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <InvoiceTimeline invoice={invoice} />
          <InvoiceSettlementChecklist invoice={invoice} />

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
                  <ShieldCheck size={20} aria-hidden />
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">
                    AI settlement decision
                  </h2>
                  <p className="text-sm text-slate-600">
                    {invoice.review.confidenceScore}% confidence ·{" "}
                    {invoice.review.source === "OPENAI"
                      ? invoice.review.model ?? "OpenAI"
                      : "rules fallback"}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-slate-700">{invoice.review.summary}</p>
              {invoice.review.settlementInstruction ? (
                <div className="rounded-lg border border-sky-100 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-950">
                    Settlement instruction
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {invoice.review.settlementInstruction}
                  </p>
                </div>
              ) : null}
              <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
                <p className="text-sm font-semibold text-slate-950">
                  {invoice.recommendation.replace("_", " ")}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {invoice.review.recommendationReason}
                </p>
              </div>
              {invoice.review.nextActions?.length ? (
                <div className="rounded-lg border border-sky-100 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-950">Next actions</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {invoice.review.nextActions.map((action) => (
                      <li key={action}>{action}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
                  <WalletCards size={20} aria-hidden />
                </span>
                <h2 className="text-xl font-semibold text-slate-950">Payment context</h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-slate-700">
                {invoice.serviceDescription}
              </p>
              {invoice.invoiceNote ? (
                <p className="rounded-lg border border-sky-100 bg-white p-4 text-sm leading-6 text-slate-600">
                  {invoice.invoiceNote}
                </p>
              ) : null}
              {invoice.supportingLink ? (
                <a
                  href={invoice.supportingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700"
                >
                  Proof of work / invoice link
                  <ExternalLink size={14} aria-hidden />
                </a>
              ) : null}
            </CardContent>
          </Card>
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
