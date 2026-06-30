import { arcConfig } from "@/lib/arc";
import type { Invoice } from "@/lib/types";

type JsonRpcResponse<T> = {
  result?: T;
  error?: {
    message?: string;
  };
};

type TransactionReceipt = {
  status?: string;
  logs?: Array<{
    address: string;
    topics: string[];
    data: string;
  }>;
};

type Transaction = {
  from?: string;
  to?: string | null;
};

const TRANSFER_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export async function verifyUsdcSettlement({
  invoice,
  txHash,
  payerWallet,
}: {
  invoice: Invoice;
  txHash: string;
  payerWallet: string;
}) {
  const usdcAddress = normalizeAddress(arcConfig.usdcAddress);

  if (!usdcAddress) {
    return { ok: false, reason: "USDC contract is not configured." };
  }

  const [receipt, transaction] = await Promise.all([
    rpc<TransactionReceipt>("eth_getTransactionReceipt", [txHash]),
    rpc<Transaction>("eth_getTransactionByHash", [txHash]),
  ]);

  if (!receipt) {
    return { ok: false, reason: "Transaction is not confirmed on Arc Testnet yet." };
  }

  if (receipt.status !== "0x1") {
    return { ok: false, reason: "Transaction did not succeed on-chain." };
  }

  if (!transaction) {
    return { ok: false, reason: "Transaction details are not available." };
  }

  if (normalizeAddress(transaction.from) !== normalizeAddress(payerWallet)) {
    return { ok: false, reason: "Transaction payer does not match connected wallet." };
  }

  if (normalizeAddress(transaction.to ?? undefined) !== usdcAddress) {
    return { ok: false, reason: "Transaction was not sent to the configured USDC contract." };
  }

  const expectedTo = normalizeAddress(invoice.recipientWallet);
  const expectedFrom = normalizeAddress(payerWallet);
  const expectedAmount = toTokenUnits(invoice.amountUSDC, 6);
  const matchingTransfer = receipt.logs?.some((log) => {
    if (normalizeAddress(log.address) !== usdcAddress) return false;
    if (log.topics[0]?.toLowerCase() !== TRANSFER_TOPIC) return false;
    if (topicToAddress(log.topics[1]) !== expectedFrom) return false;
    if (topicToAddress(log.topics[2]) !== expectedTo) return false;

    try {
      return BigInt(log.data) === expectedAmount;
    } catch {
      return false;
    }
  });

  if (!matchingTransfer) {
    return {
      ok: false,
      reason: "Transaction does not contain the expected USDC transfer.",
    };
  }

  return { ok: true, reason: "USDC transfer verified on Arc Testnet." };
}

async function rpc<T>(method: string, params: unknown[]) {
  const response = await fetch(arcConfig.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method,
      params,
    }),
  });

  if (!response.ok) {
    throw new Error("Arc RPC request failed.");
  }

  const data = await response.json() as JsonRpcResponse<T | null>;

  if (data.error) {
    throw new Error(data.error.message ?? "Arc RPC returned an error.");
  }

  return data.result ?? undefined;
}

function normalizeAddress(value: string | undefined) {
  if (!value || !/^0x[a-fA-F0-9]{40}$/.test(value)) {
    return undefined;
  }

  return value.toLowerCase();
}

function topicToAddress(topic: string | undefined) {
  if (!topic || !/^0x[a-fA-F0-9]{64}$/.test(topic)) {
    return undefined;
  }

  return `0x${topic.slice(-40)}`.toLowerCase();
}

function toTokenUnits(value: number, decimals: number) {
  const fixed = value.toFixed(decimals);
  const [whole, fraction = ""] = fixed.split(".");
  return BigInt(`${whole}${fraction.padEnd(decimals, "0")}`);
}
