import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  Gauge,
  ListChecks,
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Invoice } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function InvoiceReview({ invoice }: { invoice: Invoice }) {
  const scores = getReviewScores(invoice);
  const blockers = invoice.review.blockers ?? invoice.review.missingInformation;
  const warnings = invoice.review.warnings ?? invoice.review.approvalRisks;
  const nextActions = invoice.review.nextActions ?? buildFallbackActions(invoice);
  const settlementInstruction =
    invoice.review.settlementInstruction ?? buildFallbackSettlementInstruction(invoice);
  const reviewSource =
    invoice.review.source === "OPENAI"
      ? "OpenAI-backed readiness check for USDC settlement."
      : "Rules fallback readiness check for USDC settlement.";

  const scoreCards = [
    { label: "Completeness", value: scores.completeness },
    { label: "Wallet", value: scores.wallet },
    { label: "Vendor", value: scores.vendor },
    { label: "Settlement", value: scores.settlement },
    { label: "Docs", value: scores.documentation },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
            <BrainCircuit size={20} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold text-slate-950">AI invoice review</h2>
            <p className="text-sm text-slate-600">
              {reviewSource}
            </p>
          </div>
          <span className="hidden rounded-md border border-sky-100 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 sm:inline-flex">
            {invoice.review.source === "OPENAI" ? invoice.review.model ?? "OpenAI" : "Rules fallback"}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="break-anywhere text-sm leading-6 text-slate-700">
          {invoice.review.summary}
        </p>

        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <BadgeCheck size={16} className="text-sky-600" aria-hidden />
                Recommendation: {invoice.recommendation.replace("_", " ")}
              </p>
              <p className="break-anywhere mt-2 text-sm leading-6 text-slate-600">
                {invoice.review.recommendationReason}
              </p>
            </div>
            <div className="rounded-md border border-white bg-white/80 px-3 py-2 text-sm font-semibold text-sky-700">
              {invoice.review.confidenceScore}% confidence
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {scoreCards.map((score) => (
            <div key={score.label} className="min-w-0 rounded-lg border border-sky-100 bg-white p-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                <Gauge size={13} className="text-sky-600" aria-hidden />
                <span className="break-anywhere">{score.label}</span>
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{score.value}%</p>
              <div className="mt-2 h-1.5 rounded-full bg-slate-100">
                <div
                  className={getScoreBarClassName(score.value)}
                  style={{ width: `${score.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-sky-100 bg-white p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <ArrowRight size={16} className="text-sky-600" aria-hidden />
            Settlement instruction
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{settlementInstruction}</p>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <ReviewList title="Blockers" items={blockers} icon={ShieldAlert} emptyText="No blocking issues." />
          <ReviewList title="Warnings" items={warnings} icon={AlertTriangle} emptyText="No non-blocking warnings." />
          <ReviewList title="Next actions" items={nextActions} icon={ListChecks} emptyText="No action required." />
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <ReviewList title="Completeness" items={invoice.review.completenessCheck} icon={CheckCircle2} emptyText="No completeness notes." />
          <ReviewList title="Missing information" items={invoice.review.missingInformation} icon={CircleAlert} emptyText="No missing information." />
          <ReviewList title="Wallet notes" items={invoice.review.walletRiskNotes} icon={BrainCircuit} emptyText="No wallet notes." />
        </div>

        <p className="text-xs text-slate-500">
          Reviewed {invoice.review.reviewedAt ? formatDate(invoice.review.reviewedAt) : "during invoice creation"} via{" "}
          {invoice.review.source === "OPENAI" ? invoice.review.model ?? "OpenAI" : "local fallback rules"}.
        </p>
      </CardContent>
    </Card>
  );
}

function ReviewList({
  title,
  items,
  icon: Icon,
  emptyText,
}: {
  title: string;
  items: string[];
  icon: typeof BrainCircuit;
  emptyText: string;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-sky-100 bg-white p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
        <Icon size={16} className="text-sky-600" aria-hidden />
        {title}
      </h3>
      <ul className="break-anywhere mt-3 space-y-2 text-sm leading-6 text-slate-600">
        {items.length > 0 ? (
          items.map((item) => <li key={item}>{item}</li>)
        ) : (
          <li>{emptyText}</li>
        )}
      </ul>
    </div>
  );
}

function getReviewScores(invoice: Invoice) {
  return invoice.review.scores ?? {
    completeness: invoice.review.missingInformation.length > 0 ? 68 : 92,
    wallet: invoice.review.walletRiskNotes.some((note) => note.toLowerCase().includes("invalid")) ? 35 : 90,
    vendor: invoice.vendorEmail ? 82 : 70,
    settlement: invoice.recommendation === "APPROVE" ? 90 : 62,
    documentation: invoice.supportingLink ? 86 : 58,
  };
}

function getScoreBarClassName(value: number) {
  const color = value >= 85 ? "bg-emerald-500" : value >= 65 ? "bg-sky-500" : "bg-amber-500";
  return `h-1.5 rounded-full ${color}`;
}

function buildFallbackActions(invoice: Invoice) {
  if (invoice.recommendation === "APPROVE") {
    return [
      "Confirm recipient wallet ownership before signing.",
      "Settle only on the selected USDC network.",
      "Record the verified receipt after payment.",
    ];
  }

  return ["Resolve the missing information and rerun the review."];
}

function buildFallbackSettlementInstruction(invoice: Invoice) {
  if (invoice.recommendation === "APPROVE") {
    return `Ready for ${invoice.network || "selected network"} settlement after payer wallet confirmation.`;
  }

  if (invoice.recommendation === "REJECT") {
    return "Do not settle this invoice until the blocker is corrected.";
  }

  return "Request the missing information before preparing settlement.";
}
