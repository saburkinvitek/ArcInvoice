"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { createInvoice } from "@/lib/storage";
import type { InvoiceInput } from "@/lib/types";
import { cn } from "@/lib/utils";

const initialForm: InvoiceInput = {
  vendorName: "",
  vendorEmail: "",
  serviceDescription: "",
  amountUSDC: 0,
  recipientWallet: "",
  network: "Arc Testnet",
  invoiceNote: "",
  dueDate: "",
  supportingLink: "",
};

const optionalControlClassName =
  "border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:border-sky-300 focus:bg-white";

export function InvoiceForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = <K extends keyof InvoiceInput>(
    field: K,
    value: InvoiceInput[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitInvoice = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const invoice = await createInvoice({
      ...form,
      vendorName: form.vendorName.trim(),
      vendorEmail: form.vendorEmail?.trim() || undefined,
      serviceDescription: form.serviceDescription.trim(),
      recipientWallet: form.recipientWallet.trim(),
      network: form.network.trim(),
      invoiceNote: form.invoiceNote.trim(),
      supportingLink: form.supportingLink?.trim() || undefined,
    });

    router.push(`/invoices/${invoice.id}`);
  };

  return (
    <Card>
      <CardContent>
        <form className="grid gap-5" onSubmit={submitInvoice}>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Vendor name" htmlFor="vendorName">
              <Input
                id="vendorName"
                value={form.vendorName}
                onChange={(event) => updateField("vendorName", event.target.value)}
                required
                placeholder="Northstar Studio"
              />
            </Field>
            <Field label="Vendor email optional" htmlFor="vendorEmail" optional>
              <Input
                id="vendorEmail"
                type="email"
                value={form.vendorEmail}
                onChange={(event) => updateField("vendorEmail", event.target.value)}
                placeholder="billing@vendor.com"
                className={optionalControlClassName}
              />
            </Field>
          </div>

          <Field label="Service description" htmlFor="serviceDescription">
            <Input
              id="serviceDescription"
              value={form.serviceDescription}
              onChange={(event) => updateField("serviceDescription", event.target.value)}
              required
              placeholder="Product dashboard analytics implementation"
            />
          </Field>

          <div className="grid gap-5 md:grid-cols-3">
            <Field label="Requested amount in USDC" htmlFor="amountUSDC">
              <Input
                id="amountUSDC"
                type="number"
                min="0"
                step="0.01"
                value={form.amountUSDC || ""}
                onChange={(event) =>
                  updateField("amountUSDC", Number(event.target.value))
                }
                required
                placeholder="120"
              />
            </Field>
            <Field label="USDC network" htmlFor="network">
              <Select
                id="network"
                value={form.network}
                onChange={(event) => updateField("network", event.target.value)}
              >
                <option>Arc Testnet</option>
                <option>Ethereum</option>
                <option>Base</option>
                <option>Polygon</option>
              </Select>
            </Field>
            <Field label="Due date" htmlFor="dueDate" optional>
              <Input
                id="dueDate"
                type="date"
                value={form.dueDate}
                onChange={(event) => updateField("dueDate", event.target.value)}
                className={optionalControlClassName}
              />
            </Field>
          </div>

          <Field label="Recipient wallet address" htmlFor="recipientWallet">
            <Input
              id="recipientWallet"
              value={form.recipientWallet}
              onChange={(event) => updateField("recipientWallet", event.target.value)}
              required
              placeholder="0x..."
            />
          </Field>

          <Field
            label="Proof of work / invoice link optional"
            htmlFor="supportingLink"
            optional
          >
            <Input
              id="supportingLink"
              type="url"
              value={form.supportingLink}
              onChange={(event) => updateField("supportingLink", event.target.value)}
              placeholder="https://..."
              className={optionalControlClassName}
            />
          </Field>

          <Field label="Invoice note" htmlFor="invoiceNote">
            <Textarea
              id="invoiceNote"
              value={form.invoiceNote}
              onChange={(event) => updateField("invoiceNote", event.target.value)}
              placeholder="Add delivery details, approval context, or payment notes."
            />
          </Field>

          <Button type="submit" className="w-full sm:w-fit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 size={18} className="animate-spin" aria-hidden />
            ) : (
              <FileCheck2 size={18} aria-hidden />
            )}
            {isSubmitting ? "Checking invoice..." : "Submit for AI review"}
          </Button>

          {isSubmitting ? (
            <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
              <p className="text-sm font-semibold text-slate-950">
                Reviewing invoice with GPT-5.5
              </p>
              <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
                <LoadingCheck label="Checking wallet format" />
                <LoadingCheck label="Assessing payment context" />
                <LoadingCheck label="Preparing settlement recommendation" />
              </div>
            </div>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}

function LoadingCheck({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="size-2 rounded-full bg-sky-500" aria-hidden />
      {label}
    </span>
  );
}

function Field({
  label,
  htmlFor,
  children,
  optional = false,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className={cn(optional && "text-slate-500")}>
        {label}
      </Label>
      {children}
    </div>
  );
}
