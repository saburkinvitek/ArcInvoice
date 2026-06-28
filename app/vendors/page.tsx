"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { linkButtonClassName } from "@/components/ui/button";
import { VendorCard } from "@/components/vendors/VendorCard";
import { loadInvoices } from "@/lib/storage";
import type { Invoice } from "@/lib/types";
import { buildVendorProfiles } from "@/lib/vendors";

export default function VendorsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    let active = true;

    loadInvoices().then((items) => {
      if (active) setInvoices(items);
    });

    return () => {
      active = false;
    };
  }, []);

  const vendors = useMemo(() => buildVendorProfiles(invoices), [invoices]);

  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="Vendors"
        title="Vendor risk and payment history"
        description="Summarize reviewed vendors, total invoices, total paid USDC, risk level, payment history, and last wallet used."
        actions={
          <Link href="/invoices/new" className={linkButtonClassName("primary")}>
            <Plus size={18} aria-hidden />
            Review invoice
          </Link>
        }
      />

      {vendors.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.vendorName} vendor={vendor} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No vendors reviewed"
          description="Submit an invoice to create a vendor profile in the demo backend."
        />
      )}
    </div>
  );
}
