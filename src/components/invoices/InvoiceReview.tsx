import { BrainCircuit, CheckCircle2, CircleAlert } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Invoice } from "@/lib/types";

export function InvoiceReview({ invoice }: { invoice: Invoice }) {
  const reviewSource =
    invoice.review.source === "OPENAI"
      ? "OpenAI-backed readiness check for USDC settlement."
      : "Rules fallback readiness check for USDC settlement.";

  const groups = [
    { title: "Completeness", items: invoice.review.completenessCheck, icon: CheckCircle2 },
    { title: "Missing information", items: invoice.review.missingInformation, icon: CircleAlert },
    { title: "Risk notes", items: invoice.review.approvalRisks, icon: CircleAlert },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
            <BrainCircuit size={20} aria-hidden />
          </span>
          <div>
            <h2 className="text-xl font-semibold text-slate-950">AI invoice review</h2>
            <p className="text-sm text-slate-600">
              {reviewSource}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm leading-6 text-slate-700">{invoice.review.summary}</p>
        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-950">
              Recommendation: {invoice.recommendation.replace("_", " ")}
            </p>
            <p className="text-sm font-semibold text-sky-700">
              {invoice.review.confidenceScore}% confidence
            </p>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            {invoice.review.recommendationReason}
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {groups.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.title}
                className="rounded-lg border border-sky-100 bg-white p-4"
              >
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <Icon size={16} className="text-sky-600" aria-hidden />
                  {group.title}
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  {group.items.length > 0 ? (
                    group.items.map((item) => <li key={item}>{item}</li>)
                  ) : (
                    <li>No issues found.</li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
