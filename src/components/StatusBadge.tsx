import { cn } from "@/lib/utils";
import type { InvoiceStatus } from "@/lib/types";

const labels: Record<InvoiceStatus, string> = {
  PENDING_REVIEW: "Pending review",
  NEEDS_INFO: "Needs info",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PAID: "Paid",
};

const styles: Record<InvoiceStatus, string> = {
  PENDING_REVIEW: "border-sky-200 bg-sky-50 text-sky-700",
  NEEDS_INFO: "border-amber-200 bg-amber-50 text-amber-700",
  APPROVED: "border-blue-200 bg-blue-50 text-blue-700",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-700",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold",
        styles[status],
      )}
    >
      {labels[status]}
    </span>
  );
}
