"use client";

import { useState } from "react";

export function DemoActions() {
  const [connected, setConnected] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const resetDemo = async () => {
    setIsResetting(true);

    try {
      await fetch("/api/demo/reset", { method: "POST" });
      window.localStorage.removeItem("arcinvoice.invoices.v1");
      window.localStorage.removeItem("arcinvoice.receipts.v1");
      window.location.href = "/";
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="hidden items-center gap-2 sm:flex">
      <button
        type="button"
        onClick={() => setConnected((value) => !value)}
        className="rounded-md border border-sky-100 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-sky-50 hover:text-sky-700"
      >
        {connected ? "0x7B42...C897" : "Connect"}
      </button>
      <button
        type="button"
        onClick={resetDemo}
        disabled={isResetting}
        className="rounded-md px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-sky-50 hover:text-sky-700 disabled:opacity-50"
      >
        {isResetting ? "Resetting" : "Reset"}
      </button>
    </div>
  );
}
