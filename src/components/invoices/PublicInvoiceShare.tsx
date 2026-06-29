"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Button, linkButtonClassName } from "@/components/ui/button";

export function PublicInvoiceShare({ invoiceId }: { invoiceId: string }) {
  const [copied, setCopied] = useState(false);
  const publicPath = `/pay/${invoiceId}`;
  const publicUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return publicPath;
    }

    return `${window.location.origin}${publicPath}`;
  }, [publicPath]);

  const copyLink = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-lg border border-sky-100 bg-white p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
        Public invoice URL
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={publicPath}
          className="inline-flex min-w-0 items-center gap-2 break-all text-sm font-semibold text-sky-700"
        >
          <span>{publicPath}</span>
          <ExternalLink size={14} className="shrink-0" aria-hidden />
        </Link>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={copyLink} className="shrink-0">
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <a
            href={publicPath}
            target="_blank"
            rel="noreferrer"
            className={linkButtonClassName("secondary", "shrink-0")}
          >
            Open
          </a>
        </div>
      </div>
    </div>
  );
}
