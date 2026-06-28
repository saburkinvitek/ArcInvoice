import { ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/types";

const styles = {
  LOW: "border-emerald-200 bg-emerald-50 text-emerald-700",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-700",
  HIGH: "border-rose-200 bg-rose-50 text-rose-700",
};

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const Icon =
    risk === "LOW" ? ShieldCheck : risk === "MEDIUM" ? ShieldQuestion : ShieldAlert;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold",
        styles[risk],
      )}
    >
      <Icon size={14} aria-hidden />
      {risk.toLowerCase()} risk
    </span>
  );
}
