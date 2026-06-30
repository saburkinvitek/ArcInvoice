import { WalletCards } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { isValidWalletAddress } from "@/lib/mockReview";
import type { Invoice } from "@/lib/types";
import { shortAddress } from "@/lib/utils";

export function WalletCheckCard({ invoice }: { invoice: Invoice }) {
  const valid = isValidWalletAddress(invoice.recipientWallet);

  return (
    <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
          <WalletCards size={18} className="text-sky-600" aria-hidden />
          Verify recipient wallets before payment
        </h2>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
            Recipient wallet
          </p>
          <p className="address-text mt-2 text-sm text-slate-950">
            {invoice.recipientWallet || "Missing"}
          </p>
        </div>
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-sky-100 bg-white p-3">
            <p className="text-slate-500">Format check</p>
            <p className={valid ? "mt-1 text-emerald-700" : "mt-1 text-rose-700"}>
              {valid ? "EVM address format detected" : "Invalid or missing wallet"}
            </p>
          </div>
          <div className="rounded-lg border border-sky-100 bg-white p-3">
            <p className="text-slate-500">Display</p>
            <p className="address-text mt-1 text-slate-800">
              {shortAddress(invoice.recipientWallet)}
            </p>
          </div>
        </div>
        <ul className="break-anywhere space-y-2 text-sm leading-6 text-slate-600">
          {invoice.review.walletRiskNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
