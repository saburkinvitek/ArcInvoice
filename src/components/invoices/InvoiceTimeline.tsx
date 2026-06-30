import {
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  ReceiptText,
  WalletCards,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Invoice } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function InvoiceTimeline({ invoice }: { invoice: Invoice }) {
  const decisionComplete = invoice.status !== "PENDING_REVIEW";
  const settlementReady = invoice.status === "APPROVED" || invoice.status === "PAID";
  const steps = [
    {
      label: "Submitted",
      description: `Invoice created ${formatDate(invoice.createdAt)}.`,
      complete: true,
      icon: Clock3,
    },
    {
      label: "AI reviewed",
      description:
        invoice.review.source === "OPENAI"
          ? `Reviewed by ${invoice.review.model ?? "OpenAI"}.`
          : "Reviewed by local fallback rules.",
      complete: Boolean(invoice.review),
      icon: BrainCircuit,
    },
    {
      label: "Decision issued",
      description: invoice.recommendation.replace("_", " "),
      complete: decisionComplete,
      icon: BadgeCheck,
    },
    {
      label: "Wallet ready",
      description: settlementReady
        ? "Ready for payer wallet confirmation."
        : "Waiting for an approved settlement decision.",
      complete: settlementReady,
      icon: WalletCards,
    },
    {
      label: "USDC sent",
      description: invoice.txHash ? "Transaction hash recorded." : "No transaction recorded yet.",
      complete: Boolean(invoice.txHash),
      icon: ReceiptText,
    },
    {
      label: "Receipt verified",
      description: invoice.status === "PAID" ? "Payment receipt is available." : "Receipt pending.",
      complete: invoice.status === "PAID",
      icon: CheckCircle2,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-950">Invoice timeline</h2>
        <p className="mt-1 text-sm text-slate-600">
          Track review, decision, wallet settlement, and receipt status.
        </p>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.label} className="flex gap-3">
                <span
                  className={
                    step.complete
                      ? "grid size-8 shrink-0 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "grid size-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500"
                  }
                >
                  <Icon size={16} aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-950">{step.label}</p>
                  <p className="mt-0.5 text-sm leading-5 text-slate-600">{step.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
