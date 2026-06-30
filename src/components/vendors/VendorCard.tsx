import { WalletCards } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RiskBadge } from "@/components/RiskBadge";
import type { VendorProfile } from "@/lib/types";
import { formatDate, formatUSDC, shortAddress } from "@/lib/utils";

export function VendorCard({ vendor }: { vendor: VendorProfile }) {
  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">{vendor.vendorName}</h3>
            <p className="mt-1 text-sm text-slate-600">
              {vendor.totalInvoices} invoice{vendor.totalInvoices === 1 ? "" : "s"} reviewed
            </p>
          </div>
          <RiskBadge risk={vendor.riskLevel} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Total paid
            </p>
            <p className="mt-1 font-semibold text-slate-950">{formatUSDC(vendor.totalPaid)}</p>
          </div>
          <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Payment history
            </p>
            <p className="mt-1 font-semibold text-slate-950">
              {vendor.paymentHistory.length} records
            </p>
          </div>
          <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              First seen
            </p>
            <p className="mt-1 font-semibold text-slate-950">
              {formatDate(vendor.firstSeenAt)}
            </p>
          </div>
          <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Last invoice
            </p>
            <p className="mt-1 font-semibold text-slate-950">
              {formatDate(vendor.lastInvoiceAt)}
            </p>
          </div>
        </div>

        <div className="space-y-2 rounded-lg border border-sky-100 bg-sky-50/60 px-3 py-3 text-sm text-slate-700">
          <p className="flex items-center gap-2 font-semibold text-slate-950">
            <WalletCards size={16} className="text-sky-600" aria-hidden />
            Wallet intelligence
          </p>
          <p>Last wallet used: {shortAddress(vendor.lastWalletUsed)}</p>
          <p>Usual wallet: {shortAddress(vendor.usualWallet)}</p>
          <p>
            Wallets seen: {vendor.walletCount}
            {vendor.walletChanged ? " · changed across invoices" : " · stable"}
          </p>
          <p>Risk trend: {vendor.riskTrend}</p>
        </div>
      </CardContent>
    </Card>
  );
}
