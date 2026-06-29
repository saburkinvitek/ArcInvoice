"use client";

import { useState } from "react";
import { CheckCircle2, HelpCircle, ReceiptText, Wallet, XCircle } from "lucide-react";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TxLink } from "@/components/TxLink";
import { updateInvoiceStatus } from "@/lib/storage";
import type { Invoice, InvoiceStatus } from "@/lib/types";
import { shortAddress } from "@/lib/utils";
import { arcTestnet } from "@/lib/wagmi";

export function PaymentDecisionPanel({
  invoice,
  onChange,
}: {
  invoice: Invoice;
  onChange: (invoice: Invoice) => void;
}) {
  const [isUpdating, setIsUpdating] = useState(false);
  const { address, chainId, isConnected } = useAccount();
  const isArcNetwork = chainId === arcTestnet.id;

  const makeDecision = async (status: InvoiceStatus) => {
    setIsUpdating(true);
    const updated = await updateInvoiceStatus(invoice.id, status);
    if (updated) onChange(updated);
    setIsUpdating(false);
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-950">
          Approve payments with more confidence
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Demo mode only. No real funds are moved and receipts are simulated.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 rounded-md border border-sky-100 bg-white p-2 text-sky-700">
              <Wallet size={18} aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-950">Settlement wallet</p>
              <p className="mt-1 text-sm text-slate-600">
                {isConnected && address
                  ? `${shortAddress(address)} ${
                      isArcNetwork ? "on Arc Testnet" : "connected on another network"
                    }`
                  : "Connect a wallet to preview settlement context."}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            variant="success"
            onClick={() => makeDecision("APPROVED")}
            className="justify-start"
            disabled={isUpdating}
          >
            <CheckCircle2 size={18} aria-hidden />
            Approve payment
          </Button>
          <Button
            variant="secondary"
            onClick={() => makeDecision("NEEDS_INFO")}
            className="justify-start"
            disabled={isUpdating}
          >
            <HelpCircle size={18} aria-hidden />
            Request more info
          </Button>
          <Button
            variant="danger"
            onClick={() => makeDecision("REJECTED")}
            className="justify-start"
            disabled={isUpdating}
          >
            <XCircle size={18} aria-hidden />
            Reject payment
          </Button>
          <Button
            variant="primary"
            onClick={() => makeDecision("PAID")}
            className="justify-start"
            disabled={isUpdating}
          >
            <ReceiptText size={18} aria-hidden />
            Mark as paid
          </Button>
        </div>

        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <p className="mb-3 text-sm font-semibold text-slate-950">
            Arcscan-ready receipts
          </p>
          <TxLink txHash={invoice.txHash} />
        </div>
      </CardContent>
    </Card>
  );
}
