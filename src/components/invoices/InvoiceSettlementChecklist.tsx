import {
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  FileCheck2,
  Network,
  ReceiptText,
  WalletCards,
} from "lucide-react";
import { isAddress } from "viem";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Invoice } from "@/lib/types";

export function InvoiceSettlementChecklist({ invoice }: { invoice: Invoice }) {
  const blockers = invoice.review.blockers ?? invoice.review.missingInformation;
  const hasNoBlockers = blockers.length === 0;
  const hasWallet = isAddress(invoice.recipientWallet);
  const hasNetwork = Boolean(invoice.network.trim());
  const hasPaymentContext = Boolean(
    invoice.serviceDescription.trim() &&
      invoice.amountUSDC > 0 &&
      (invoice.invoiceNote.trim() || invoice.supportingLink),
  );
  const readyForSettlement =
    invoice.status === "APPROVED" || invoice.status === "PAID";

  const checks = [
    {
      label: "AI review generated",
      description:
        invoice.review.source === "OPENAI"
          ? `Reviewed with ${invoice.review.model ?? "OpenAI"}.`
          : "Reviewed with local fallback rules.",
      complete: Boolean(invoice.review),
      icon: BrainCircuit,
    },
    {
      label: "Invoice completeness",
      description: hasNoBlockers
        ? "No blocking missing information was found."
        : "Missing information should be resolved before settlement.",
      complete: hasNoBlockers,
      icon: FileCheck2,
    },
    {
      label: "Recipient wallet",
      description: hasWallet
        ? "Recipient wallet is a valid EVM address."
        : "Recipient wallet is missing or invalid.",
      complete: hasWallet,
      icon: WalletCards,
    },
    {
      label: "USDC network",
      description: hasNetwork
        ? `${invoice.network} is selected for settlement.`
        : "Settlement network is not selected.",
      complete: hasNetwork,
      icon: Network,
    },
    {
      label: "Payment context",
      description: hasPaymentContext
        ? "Service scope, amount, and supporting context are present."
        : "Add service notes or proof before payment.",
      complete: hasPaymentContext,
      icon: BadgeCheck,
    },
    {
      label: "Approval recommendation",
      description: readyForSettlement
        ? "Ready for payer wallet confirmation."
        : "Not ready for payment yet.",
      complete: readyForSettlement,
      icon: CheckCircle2,
    },
    {
      label: "USDC payment verified",
      description: invoice.txHash
        ? "Payment transaction is stored for Arcscan verification."
        : "Waiting for testnet USDC payment.",
      complete: Boolean(invoice.txHash),
      icon: ReceiptText,
    },
    {
      label: "Registry anchor",
      description: invoice.receiptRegistryTxHash
        ? "Receipt anchor is recorded in the ArcInvoice registry."
        : "Created after a verified on-chain settlement.",
      complete: Boolean(invoice.receiptRegistryTxHash),
      icon: ReceiptText,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-950">
          Settlement checklist
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Follow the invoice from AI review to wallet payment and on-chain
          receipt anchoring.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {checks.map((check) => {
            const Icon = check.icon;
            return (
              <div
                key={check.label}
                className="flex min-w-0 gap-3 rounded-lg border border-sky-100 bg-sky-50/50 p-3"
              >
                <span
                  className={
                    check.complete
                      ? "grid size-8 shrink-0 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "grid size-8 shrink-0 place-items-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700"
                  }
                >
                  {check.complete ? (
                    <Icon size={16} aria-hidden />
                  ) : (
                    <CircleAlert size={16} aria-hidden />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950">
                    {check.label}
                  </p>
                  <p className="break-anywhere mt-0.5 text-sm leading-5 text-slate-600">
                    {check.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
