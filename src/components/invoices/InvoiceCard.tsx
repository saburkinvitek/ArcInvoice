import Link from "next/link";
import { ArrowRight, WalletCards } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RiskBadge } from "@/components/RiskBadge";
import { StatusBadge } from "@/components/StatusBadge";
import type { Invoice } from "@/lib/types";
import { formatDate, formatUSDC, shortAddress } from "@/lib/utils";

export function InvoiceCard({ invoice }: { invoice: Invoice }) {
  return (
    <Link href={`/invoices/${invoice.id}`} className="block">
      <Card className="h-full transition hover:border-sky-200 hover:bg-sky-50/60">
        <CardContent className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">{invoice.vendorName}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                {invoice.serviceDescription}
              </p>
            </div>
            <ArrowRight className="shrink-0 text-slate-500" size={18} aria-hidden />
          </div>

          <div className="flex flex-wrap gap-2">
            <StatusBadge status={invoice.status} />
            <RiskBadge risk={invoice.riskLevel} />
          </div>

          <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Amount
              </p>
              <p className="mt-1 font-semibold text-slate-950">
                {formatUSDC(invoice.amountUSDC)}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                Created
              </p>
              <p className="mt-1">{formatDate(invoice.createdAt)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-sky-100 bg-sky-50/60 px-3 py-2 text-sm text-slate-700">
            <WalletCards size={16} className="text-sky-600" aria-hidden />
            {shortAddress(invoice.recipientWallet)}
          </div>

          <p className="text-sm text-slate-600">
            Recommendation:{" "}
            <span className="font-semibold text-slate-950">
              {invoice.recommendation.replace("_", " ")}
            </span>
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
