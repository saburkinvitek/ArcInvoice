"use client";

import { useState } from "react";
import { AlertCircle, LogOut, Wallet } from "lucide-react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";
import { arcTestnet } from "@/lib/wagmi";
import { cn, shortAddress } from "@/lib/utils";

export function DemoActions() {
  const [isResetting, setIsResetting] = useState(false);
  const [walletMessage, setWalletMessage] = useState("");
  const { address, chainId, isConnected } = useAccount();
  const { connectors, connectAsync, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain();

  const injectedConnector = connectors.find((connector) => connector.type === "injected");
  const isArcNetwork = chainId === arcTestnet.id;

  const resetDemo = async () => {
    setIsResetting(true);

    try {
      const response = await fetch("/api/demo/reset", { method: "POST" });

      if (!response.ok) {
        setWalletMessage("Admin login is required to reset demo data.");
        return;
      }

      window.localStorage.removeItem("arcinvoice.invoices.v1");
      window.localStorage.removeItem("arcinvoice.receipts.v1");
      window.location.href = "/";
    } finally {
      setIsResetting(false);
    }
  };

  const connectWallet = async () => {
    setWalletMessage("");

    if (!injectedConnector) {
      setWalletMessage("Install a browser wallet to connect.");
      return;
    }

    try {
      await connectAsync({ connector: injectedConnector, chainId: arcTestnet.id });
    } catch (error) {
      setWalletMessage(getWalletErrorMessage(error, "Wallet connection cancelled."));
    }
  };

  const switchToArc = async () => {
    setWalletMessage("");

    try {
      await switchChainAsync({ chainId: arcTestnet.id });
    } catch (error) {
      setWalletMessage(getWalletErrorMessage(error, "Could not switch to Arc Testnet."));
    }
  };

  const disconnectWallet = () => {
    setWalletMessage("");
    disconnect();
  };

  return (
    <div className="relative flex items-center gap-2">
      {isConnected ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={isArcNetwork ? undefined : switchToArc}
            disabled={isArcNetwork || isSwitching}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold shadow-sm transition disabled:cursor-default",
              isArcNetwork
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100",
            )}
            title={isArcNetwork ? "Connected to Arc Testnet" : "Switch to Arc Testnet"}
          >
            <span
              className={cn(
                "size-2 rounded-full",
                isArcNetwork ? "bg-emerald-500" : "bg-amber-500",
              )}
              aria-hidden
            />
            {address ? shortAddress(address) : "Connected"}
          </button>
          <button
            type="button"
            onClick={disconnectWallet}
            className="inline-flex min-h-10 items-center justify-center rounded-md border border-sky-100 bg-white px-2.5 py-2 text-slate-500 shadow-sm transition hover:bg-sky-50 hover:text-sky-700"
            title="Disconnect wallet"
            aria-label="Disconnect wallet"
          >
            <LogOut size={16} aria-hidden />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={connectWallet}
          disabled={isConnecting}
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-sky-100 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-sky-50 hover:text-sky-700 disabled:opacity-60"
        >
          <Wallet size={16} aria-hidden />
          {isConnecting ? "Connecting" : "Connect wallet"}
        </button>
      )}
      <button
        type="button"
        onClick={resetDemo}
        disabled={isResetting}
        className="hidden rounded-md px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-sky-50 hover:text-sky-700 disabled:opacity-50 md:block"
      >
        {isResetting ? "Resetting" : "Reset"}
      </button>
      {walletMessage ? (
        <div className="absolute right-0 top-12 z-50 flex w-72 items-start gap-2 rounded-lg border border-amber-200 bg-white p-3 text-xs text-amber-800 shadow-xl">
          <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden />
          <span>{walletMessage}</span>
        </div>
      ) : null}
    </div>
  );
}

function getWalletErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) {
    if (error.message.toLowerCase().includes("user rejected")) {
      return "Wallet request was rejected.";
    }

    if (error.message.toLowerCase().includes("provider")) {
      return "No browser wallet provider was detected.";
    }
  }

  return fallback;
}
