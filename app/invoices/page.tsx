"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { InvoiceCard } from "@/components/invoices/InvoiceCard";
import { PageHeader } from "@/components/PageHeader";
import { linkButtonClassName } from "@/components/ui/button";
import { loadInvoices } from "@/lib/storage";
import type { Invoice, InvoiceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type FilterValue = "ALL" | InvoiceStatus;

const filters: { label: string; value: FilterValue }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending review", value: "PENDING_REVIEW" },
  { label: "Needs info", value: "NEEDS_INFO" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Paid", value: "PAID" },
];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filter, setFilter] = useState<FilterValue>("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    loadInvoices()
      .then((items) => {
        if (active) setInvoices(items);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredInvoices = useMemo(() => {
    if (filter === "ALL") return invoices;
    return invoices.filter((invoice) => invoice.status === filter);
  }, [filter, invoices]);

  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="Invoice queue"
        title="Review status, risk, and payment readiness"
        description="Filter the demo queue by decision state and open any invoice for wallet risk review, approval, and simulated USDC receipt creation."
        actions={
          <Link href="/invoices/new" className={linkButtonClassName("primary")}>
            <Plus size={18} aria-hidden />
            New invoice
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm font-medium transition",
              filter === item.value
                ? "border-sky-300 bg-sky-100 text-sky-800"
                : "border-sky-100 bg-white/72 text-slate-600 hover:bg-sky-50 hover:text-sky-700",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <EmptyState
          title="Loading invoice queue"
          description="Fetching invoices from the ArcInvoice backend."
        />
      ) : filteredInvoices.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredInvoices.map((invoice) => (
            <InvoiceCard key={invoice.id} invoice={invoice} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No invoices match this filter"
          description="Submit an invoice or change the filter to see the demo review queue."
        />
      )}
    </div>
  );
}
