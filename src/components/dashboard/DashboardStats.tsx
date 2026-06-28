import { AlertTriangle, CheckCircle2, Clock3, ReceiptText, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Invoice } from "@/lib/types";
import { formatUSDC } from "@/lib/utils";

export function DashboardStats({ invoices }: { invoices: Invoice[] }) {
  const stats = [
    {
      label: "Total invoices",
      value: invoices.length.toString(),
      icon: ReceiptText,
    },
    {
      label: "Pending USDC",
      value: formatUSDC(
        invoices
          .filter((invoice) => ["PENDING_REVIEW", "NEEDS_INFO"].includes(invoice.status))
          .reduce((sum, invoice) => sum + invoice.amountUSDC, 0),
      ),
      icon: Clock3,
    },
    {
      label: "Approved USDC",
      value: formatUSDC(
        invoices
          .filter((invoice) => invoice.status === "APPROVED")
          .reduce((sum, invoice) => sum + invoice.amountUSDC, 0),
      ),
      icon: CheckCircle2,
    },
    {
      label: "Paid USDC",
      value: formatUSDC(
        invoices
          .filter((invoice) => invoice.status === "PAID")
          .reduce((sum, invoice) => sum + invoice.amountUSDC, 0),
      ),
      icon: ReceiptText,
    },
    {
      label: "High-risk invoices",
      value: invoices.filter((invoice) => invoice.riskLevel === "HIGH").length.toString(),
      icon: AlertTriangle,
    },
    {
      label: "Vendors reviewed",
      value: new Set(invoices.map((invoice) => invoice.vendorName)).size.toString(),
      icon: Users,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label}>
            <CardContent className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{stat.value}</p>
              </div>
              <span className="grid size-11 place-items-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
                <Icon size={21} aria-hidden />
              </span>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
