"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Loader2,
  ReceiptText,
  Wallet,
  XCircle,
} from "lucide-react";
import { erc20Abi, isAddress, parseUnits } from "viem";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AddressLink } from "@/components/AddressLink";
import { TxLink } from "@/components/TxLink";
import { arcConfig } from "@/lib/arc";
import { settleInvoice, updateInvoiceStatus } from "@/lib/storage";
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
  const [settlementMessage, setSettlementMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoaded, setAdminLoaded] = useState(false);
  const { address, chainId, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: arcTestnet.id });
  const { writeContractAsync, isPending: isWriting } = useWriteContract();
  const isArcNetwork = chainId === arcTestnet.id;
  const hasUsdcContract = isAddress(arcConfig.usdcAddress);
  const canSettle =
    invoice.status === "APPROVED" &&
    isConnected &&
    isArcNetwork &&
    hasUsdcContract &&
    isAddress(invoice.recipientWallet);

  useEffect(() => {
    let active = true;

    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json() as Promise<{ admin: boolean }>)
      .then((data) => {
        if (active) setIsAdmin(data.admin);
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      })
      .finally(() => {
        if (active) setAdminLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const makeDecision = async (status: InvoiceStatus) => {
    setIsUpdating(true);
    setSettlementMessage("");

    try {
      const updated = await updateInvoiceStatus(invoice.id, status);
      if (updated) onChange(updated);
    } catch (error) {
      setSettlementMessage(getSettlementErrorMessage(error));
    } finally {
      setIsUpdating(false);
    }
  };

  const settleWithUsdc = async () => {
    setSettlementMessage("");

    if (!address) {
      setSettlementMessage("Connect a wallet before settlement.");
      return;
    }

    if (!isArcNetwork) {
      setSettlementMessage("Switch your wallet to Arc Testnet before settlement.");
      return;
    }

    if (!hasUsdcContract) {
      setSettlementMessage("USDC testnet contract is not configured yet.");
      return;
    }

    if (!isAddress(invoice.recipientWallet)) {
      setSettlementMessage("Recipient wallet is not a valid EVM address.");
      return;
    }

    setIsUpdating(true);

    try {
      const txHash = await writeContractAsync({
        address: arcConfig.usdcAddress as `0x${string}`,
        abi: erc20Abi,
        functionName: "transfer",
        args: [
          invoice.recipientWallet as `0x${string}`,
          parseUnits(invoice.amountUSDC.toFixed(6), 6),
        ],
        chainId: arcTestnet.id,
      });

      const receipt = await publicClient?.waitForTransactionReceipt({
        hash: txHash,
        timeout: 120_000,
      });

      if (receipt?.status === "reverted") {
        throw new Error("Transaction reverted.");
      }

      const updated = await settleInvoice(invoice.id, {
        txHash,
        payerWallet: address,
        settlementMode: "ONCHAIN_TESTNET",
      });

      if (updated) onChange(updated);
      setSettlementMessage("USDC settlement recorded.");
    } catch (error) {
      setSettlementMessage(getSettlementErrorMessage(error));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-950">
          AI settlement decision
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          ArcInvoice reviewed this invoice automatically. Low-risk invoices are
          approved for wallet settlement without a manual approval step.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <p className="text-sm font-semibold text-slate-950">
            AI result: {getAiDecisionLabel(invoice.status)}
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {getAiDecisionDescription(invoice.status)}
          </p>
        </div>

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

        <div className="rounded-lg border border-sky-100 bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-950">USDC testnet settlement</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Available when AI approves the invoice. The connected wallet signs
                the USDC transfer, then ArcInvoice verifies the on-chain transfer
                before recording a receipt.
              </p>
            </div>
            <Button
              variant="primary"
              onClick={settleWithUsdc}
              className="shrink-0 justify-start sm:justify-center"
              disabled={isUpdating || isWriting || !canSettle}
            >
              {isUpdating || isWriting ? (
                <Loader2 size={18} className="animate-spin" aria-hidden />
              ) : (
                <ReceiptText size={18} aria-hidden />
              )}
              Settle with USDC
            </Button>
          </div>
          <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
            <CheckItem active={invoice.status === "APPROVED"} label="AI approved for settlement" />
            <CheckItem active={isConnected} label="Wallet connected" />
            <CheckItem active={isArcNetwork} label="Arc Testnet selected" />
            <CheckItem active={hasUsdcContract} label="USDC contract configured" />
            <CheckItem active={Boolean(invoice.txHash)} label="Verified receipt recorded" />
          </div>
          {settlementMessage ? (
            <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
              <span>{settlementMessage}</span>
            </div>
          ) : null}
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-950">Override AI decision</p>
              <p className="mt-1 text-sm text-slate-600">
                Admin-only controls for demos, disputes, or correcting an automated decision.
              </p>
            </div>
            {!isAdmin && adminLoaded ? (
              <Link
                href="/admin"
                className="inline-flex min-h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-sky-50"
              >
                Admin login
              </Link>
            ) : null}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Button
              variant="success"
              onClick={() => makeDecision("APPROVED")}
              className="justify-start"
              disabled={isUpdating || !isAdmin}
            >
              <CheckCircle2 size={18} aria-hidden />
              Mark ready for settlement
            </Button>
            <Button
              variant="secondary"
              onClick={() => makeDecision("NEEDS_INFO")}
              className="justify-start"
              disabled={isUpdating || !isAdmin}
            >
              <HelpCircle size={18} aria-hidden />
              Request changes
            </Button>
            <Button
              variant="danger"
              onClick={() => makeDecision("REJECTED")}
              className="justify-start"
              disabled={isUpdating || !isAdmin}
            >
              <XCircle size={18} aria-hidden />
              Stop settlement
            </Button>
            <Button
              variant="secondary"
              onClick={() => makeDecision("PENDING_REVIEW")}
              className="justify-start"
              disabled={isUpdating || !isAdmin}
            >
              <ReceiptText size={18} aria-hidden />
              Reopen AI review
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
          <p className="mb-3 text-sm font-semibold text-slate-950">
            Arcscan-ready receipts
          </p>
          <div className="space-y-3">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                USDC payment tx
              </p>
              <TxLink txHash={invoice.txHash} label="Verify payment on Arcscan" />
            </div>
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                Receipt registry tx
              </p>
              <TxLink
                txHash={invoice.receiptRegistryTxHash}
                label="Verify registry anchor"
              />
            </div>
            {invoice.receiptRegistryAddress ? (
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                  Registry contract
                </p>
                <AddressLink
                  address={invoice.receiptRegistryAddress}
                  label="Open registry contract"
                />
              </div>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getAiDecisionLabel(status: Invoice["status"]) {
  if (status === "APPROVED") return "Approved for settlement";
  if (status === "NEEDS_INFO") return "Needs more information";
  if (status === "REJECTED") return "Rejected by review";
  if (status === "PAID") return "Paid";
  return "Review pending";
}

function getAiDecisionDescription(status: Invoice["status"]) {
  if (status === "APPROVED") {
    return "The invoice passed the automated checks and is ready for a payer wallet signature.";
  }

  if (status === "NEEDS_INFO") {
    return "The submitter should add missing proof, context, or clearer delivery details before settlement.";
  }

  if (status === "REJECTED") {
    return "The invoice did not pass the automated checks and should not be settled as submitted.";
  }

  if (status === "PAID") {
    return "USDC settlement has been recorded for this invoice.";
  }

  return "The invoice is waiting for a review result.";
}

function CheckItem({ active, label }: { active: boolean; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className={
          active ? "size-2 rounded-full bg-emerald-500" : "size-2 rounded-full bg-slate-300"
        }
        aria-hidden
      />
      {label}
    </span>
  );
}

function getSettlementErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    const message = error.message.toLowerCase();

    if (message.includes("user rejected")) {
      return "Wallet transaction was rejected.";
    }

    if (message.includes("admin login")) {
      return "Admin login is required for this action.";
    }

    if (message.includes("insufficient")) {
      return "Insufficient testnet USDC or gas for settlement.";
    }

    if (message.includes("reverted")) {
      return "USDC transfer reverted on-chain.";
    }

    return error.message;
  }

  return "Could not complete USDC settlement.";
}
