import { ExternalLink } from "lucide-react";
import { buildArcscanAddressUrl } from "@/lib/arc";
import { shortAddress } from "@/lib/utils";

export function AddressLink({
  address,
  label,
}: {
  address?: string;
  label?: string;
}) {
  if (!address) {
    return <span className="text-sm text-slate-500">Not configured</span>;
  }

  return (
    <a
      href={buildArcscanAddressUrl(address)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
    >
      {label ?? shortAddress(address)}
      <ExternalLink size={14} aria-hidden />
    </a>
  );
}
