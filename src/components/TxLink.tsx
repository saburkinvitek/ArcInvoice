import { ExternalLink } from "lucide-react";
import { buildArcscanTxUrl } from "@/lib/arc";
import { shortAddress } from "@/lib/utils";

export function TxLink({
  txHash,
  label,
}: {
  txHash?: string;
  label?: string;
}) {
  if (!txHash) {
    return <span className="text-sm text-slate-500">No receipt yet</span>;
  }

  return (
    <a
      href={buildArcscanTxUrl(txHash)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
    >
      {label ?? shortAddress(txHash)}
      <ExternalLink size={14} aria-hidden />
    </a>
  );
}
