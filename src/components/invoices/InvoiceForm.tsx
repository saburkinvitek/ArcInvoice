"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { createInvoice } from "@/lib/storage";
import type { InvoiceInput } from "@/lib/types";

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
            <Field label="Vendor email optional" htmlFor="vendorEmail">
              <Input
                id="vendorEmail"
                type="email"
                value={form.vendorEmail}
                onChange={(event) => updateField("vendorEmail", event.target.value)}
                placeholder="billing@vendor.com"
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
            <Field label="Due date" htmlFor="dueDate">
              <Input
                id="dueDate"
                type="date"
                value={form.dueDate}
                onChange={(event) => updateField("dueDate", event.target.value)}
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

          <Field label="Supporting link optional" htmlFor="supportingLink">
            <Input
              id="supportingLink"
              type="url"
              value={form.supportingLink}
              onChange={(event) => updateField("supportingLink", event.target.value)}
              placeholder="https://..."
            />
          </Field>

          <Field label="Invoice note" htmlFor="invoiceNote">
            <Textarea
              id="invoiceNote"
              value={form.invoiceNote}
              onChange={(event) => updateField("invoiceNote", event.target.value)}
              placeholder="Add reviewer context, delivery details, or payment notes."
            />
          </Field>

          <Button type="submit" className="w-full sm:w-fit" disabled={isSubmitting}>
            <FileCheck2 size={18} aria-hidden />
            {isSubmitting ? "Generating review..." : "Generate AI-style review"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}
