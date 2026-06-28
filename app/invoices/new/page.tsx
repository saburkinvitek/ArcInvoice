import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { PageHeader } from "@/components/PageHeader";

export default function NewInvoicePage() {
  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="Submit invoice"
        title="Review a vendor invoice before settlement"
        description="Enter invoice details, recipient wallet, and payment context. ArcInvoice will generate a mock AI review and route you to the approval workspace."
      />
      <InvoiceForm />
    </div>
  );
}
