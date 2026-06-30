import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { RegistryOverviewCard } from "@/components/registry/RegistryOverviewCard";
import { linkButtonClassName } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { listReceipts } from "@/lib/serverDb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Receipt registry | ArcInvoice",
  description:
    "ArcInvoice receipt registry contract and Arc Testnet anchoring status.",
};

export default async function RegistryPage() {
  const receipts = await listReceipts();
  const anchoredReceipts = receipts.filter(
    (receipt) => receipt.receiptRegistryTxHash,
  ).length;

  return (
    <div className="shell py-10">
      <div className="mb-8 flex flex-col gap-4 border-b border-sky-100 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">
            Contract registry
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-normal text-slate-950 md:text-5xl">
            Arc Testnet receipt anchors
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            This contract gives each verified paid invoice a public receipt
            anchor without taking custody of funds.
          </p>
        </div>
        <Link href="/dashboard" className={linkButtonClassName("secondary")}>
          <ArrowLeft size={18} aria-hidden />
          Back to dashboard
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <RegistryOverviewCard anchoredReceipts={anchoredReceipts} />

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
                <ShieldCheck size={20} aria-hidden />
              </span>
              <div>
                <h2 className="text-xl font-semibold text-slate-950">
                  Verification flow
                </h2>
                <p className="text-sm text-slate-600">
                  What happens after a payer signs the USDC transfer.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {[
                "ArcInvoice reads the submitted transaction receipt from Arc RPC.",
                "The server verifies payer, vendor wallet, USDC token, amount, and success status.",
                "A review hash is generated from the invoice and AI decision fields.",
                "The recorder wallet writes a receipt anchor into the registry contract.",
                "The invoice stores both the payment tx and registry tx for Arcscan verification.",
              ].map((item, index) => (
                <li key={item} className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-md border border-sky-100 bg-sky-50 text-sm font-semibold text-sky-700">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-6 text-slate-600">{item}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
