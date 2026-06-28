import { FileSearch } from "lucide-react";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-sky-200 bg-white/72 p-8 text-center shadow-sm">
      <FileSearch className="mx-auto mb-3 text-slate-500" size={32} aria-hidden />
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">{description}</p>
    </div>
  );
}
