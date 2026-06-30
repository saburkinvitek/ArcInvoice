import Link from "next/link";
import { ArrowRight, BadgeCheck, CircleAlert, DatabaseZap, ReceiptText } from "lucide-react";
import { AddressLink } from "@/components/AddressLink";
import { TxLink } from "@/components/TxLink";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function RegistryOverviewCard({
  anchoredReceipts = 0,
  compact = false,
}: {
  anchoredReceipts?: number;
  compact?: boolean;
}) {
  const registryAddress = process.env.NEXT_PUBLIC_RECEIPT_REGISTRY_ADDRESS;
  const deployTxHash = process.env.NEXT_PUBLIC_RECEIPT_REGISTRY_DEPLOY_TX;
  const configured = Boolean(registryAddress);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
            <DatabaseZap size={20} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold text-slate-950">
              Receipt registry
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              ArcInvoice anchors verified USDC payment receipts on Arc Testnet
              after the payment transaction has already been checked.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <RegistryFact
            label="Contract status"
            value={configured ? "Live on Arc Testnet" : "Not configured"}
            tone={configured ? "success" : "warning"}
          />
          <RegistryFact
            label="Anchored receipts"
            value={String(anchoredReceipts)}
            tone={anchoredReceipts > 0 ? "success" : "neutral"}
          />
        </div>

        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Registry contract
          </p>
          <AddressLink address={registryAddress} />
        </div>

        {deployTxHash ? (
          <div className="rounded-lg border border-sky-100 bg-white p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Deployment transaction
            </p>
            <TxLink txHash={deployTxHash} label="Verify deploy tx" />
          </div>
        ) : null}

        {!compact ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <ReceiptText size={16} className="text-sky-600" aria-hidden />
              What gets recorded
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The contract stores an invoice id hash, payer wallet, vendor
              wallet, USDC token, amount, payment tx hash, AI review hash, and
              timestamp. It does not hold funds.
            </p>
          </div>
        ) : null}

        {compact ? (
          <Link
            href="/registry"
            className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700"
          >
            Open registry details
            <ArrowRight size={14} aria-hidden />
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}

function RegistryFact({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "success" | "warning" | "neutral";
}) {
  const Icon = tone === "warning" ? CircleAlert : BadgeCheck;
  const className =
    tone === "success"
      ? "border-emerald-100 bg-emerald-50/70 text-emerald-700"
      : tone === "warning"
        ? "border-amber-100 bg-amber-50/70 text-amber-700"
        : "border-sky-100 bg-sky-50/60 text-sky-700";

  return (
    <div className={`rounded-lg border p-4 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-80">
        {label}
      </p>
      <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} aria-hidden />
        {value}
      </p>
    </div>
  );
}
