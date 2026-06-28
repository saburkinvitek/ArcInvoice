import { redirect } from "next/navigation";

export default function DemoPage() {
  redirect("/invoices/new");
}
