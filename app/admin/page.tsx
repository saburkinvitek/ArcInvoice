import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function AdminPage() {
  return (
    <div className="shell py-10">
      <PageHeader
        eyebrow="Admin"
        title="Manual override controls"
        description="AI decides normal invoice readiness automatically. Sign in only to override an AI decision, reopen a review, or reset demo data."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,520px)_1fr]">
        <AdminLoginForm />
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-950">Protected actions</h2>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3 text-sm text-slate-600">
              <li>Override an AI decision when a demo or dispute needs correction.</li>
              <li>Reopen invoice reviews after the AI has already classified them.</li>
              <li>Reset the demo database to the seeded invoice set.</li>
              <li>Keep public invoice pages read-only for vendors and clients.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
