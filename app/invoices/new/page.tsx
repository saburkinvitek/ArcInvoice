import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const reviewChecks = [
  "Invoice completeness",
  "Wallet format",
  "USDC network",
  "Payment context",
  "Missing information",
  "AI settlement decision",
];

export default function NewInvoicePage() {
  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="Submit invoice"
        title="Submit an invoice for AI settlement review"
        description="Enter delivery details, recipient wallet, and payment context. ArcInvoice automatically checks readiness and tells you whether the invoice is approved for USDC settlement, needs more information, or should be rejected."
        actions={
          <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700">
            Demo mode &mdash; no real funds moved
          </span>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,740px)_320px]">
        <InvoiceForm />
        <ReviewChecksCard />
      </div>
    </div>
  );
}

function ReviewChecksCard() {
  return (
    <Card className="lg:sticky lg:top-24">
      <CardHeader className="p-4">
        <h2 className="text-base font-semibold text-slate-950">Review checks</h2>
      </CardHeader>
      <CardContent className="p-4">
        <ul className="space-y-3">
          {reviewChecks.map((check) => (
            <li key={check} className="flex items-center gap-3 text-sm text-slate-700">
              <span className="h-2 w-2 rounded-full bg-sky-400" aria-hidden />
              <span>{check}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
