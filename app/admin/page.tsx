import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function AdminPage() {
  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="Admin"
        title="Control payment decisions"
        description="Sign in before approving invoices, settling USDC payments, reopening reviews, or resetting demo data."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,520px)_1fr]">
        <AdminLoginForm />
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-950">Protected actions</h2>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3 text-sm text-slate-600">
              <li>Approve, reject, or request more information on invoice reviews.</li>
              <li>Record Arc Testnet USDC settlement receipts after wallet transactions.</li>
              <li>Reset the demo database to the seeded invoice set.</li>
              <li>Keep public invoice pages read-only for vendors and clients.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
