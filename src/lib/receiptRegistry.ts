import "server-only";

import {
  createPublicClient,
  createWalletClient,
  defineChain,
  getAddress,
  http,
  isAddress,
  keccak256,
  parseAbi,
  parseUnits,
  toBytes,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { arcConfig } from "@/lib/arc";
import type { Invoice } from "@/lib/types";

export const receiptRegistryAbi = parseAbi([
  "function recordReceipt(bytes32 invoiceIdHash,address payer,address vendorWallet,address usdcToken,uint256 amount,bytes32 paymentTxHash,bytes32 reviewHash)",
  "function receiptExists(bytes32 invoiceIdHash) view returns (bool)",
]);

export type ReceiptRegistryResult =
  | {
      ok: true;
      txHash: string;
      registryAddress: string;
      recordedAt: string;
    }
  | {
      ok: false;
      skipped: true;
      reason: string;
    };

export async function recordInvoiceReceiptOnChain({
  invoice,
  paymentTxHash,
  payerWallet,
}: {
  invoice: Invoice;
  paymentTxHash: string;
  payerWallet: string;
}): Promise<ReceiptRegistryResult> {
  const registryAddress = process.env.NEXT_PUBLIC_RECEIPT_REGISTRY_ADDRESS?.trim();
  const privateKey = normalizePrivateKey(
    process.env.ARCINVOICE_REGISTRY_RECORDER_PRIVATE_KEY,
  );

  if (!registryAddress || !isAddress(registryAddress)) {
    return {
      ok: false,
      skipped: true,
      reason: "Receipt registry contract is not configured.",
    };
  }

  if (!privateKey) {
    return {
      ok: false,
      skipped: true,
      reason: "Receipt registry recorder key is not configured.",
    };
  }

  if (!isAddress(payerWallet) || !isAddress(invoice.recipientWallet)) {
    return {
      ok: false,
      skipped: true,
      reason: "Receipt registry requires valid payer and vendor wallets.",
    };
  }

  if (!isAddress(arcConfig.usdcAddress)) {
    return {
      ok: false,
      skipped: true,
      reason: "USDC contract is not configured.",
    };
  }

  if (!/^0x[a-fA-F0-9]{64}$/.test(paymentTxHash)) {
    return {
      ok: false,
      skipped: true,
      reason: "Payment transaction hash is invalid.",
    };
  }

  const account = privateKeyToAccount(privateKey);
  const chain = defineChain({
    id: arcConfig.chainId,
    name: "Arc Testnet",
    nativeCurrency: {
      decimals: 18,
      name: "Arc Testnet ETH",
      symbol: "ETH",
    },
    rpcUrls: {
      default: {
        http: [arcConfig.rpcUrl],
      },
    },
  });
  const publicClient = createPublicClient({
    chain,
    transport: http(arcConfig.rpcUrl),
  });
  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(arcConfig.rpcUrl),
  });
  const address = getAddress(registryAddress);
  const invoiceIdHash = buildInvoiceIdHash(invoice.id);
  const exists = await publicClient.readContract({
    address,
    abi: receiptRegistryAbi,
    functionName: "receiptExists",
    args: [invoiceIdHash],
  });

  if (exists) {
    return {
      ok: false,
      skipped: true,
      reason: "Receipt is already recorded on-chain.",
    };
  }

  const hash = await walletClient.writeContract({
    address,
    abi: receiptRegistryAbi,
    functionName: "recordReceipt",
    args: [
      invoiceIdHash,
      getAddress(payerWallet),
      getAddress(invoice.recipientWallet),
      getAddress(arcConfig.usdcAddress),
      parseUnits(invoice.amountUSDC.toFixed(6), 6),
      paymentTxHash as Hex,
      buildReviewHash(invoice),
    ],
  });
  const receipt = await publicClient.waitForTransactionReceipt({
    hash,
    timeout: 120_000,
  });

  if (receipt.status !== "success") {
    throw new Error("Receipt registry transaction reverted.");
  }

  return {
    ok: true,
    txHash: hash,
    registryAddress: address,
    recordedAt: new Date().toISOString(),
  };
}

export function buildInvoiceIdHash(invoiceId: string) {
  return keccak256(toBytes(invoiceId));
}

function buildReviewHash(invoice: Invoice) {
  return keccak256(
    toBytes(
      JSON.stringify({
        invoiceId: invoice.id,
        status: invoice.status,
        riskLevel: invoice.riskLevel,
        recommendation: invoice.recommendation,
        source: invoice.review.source,
        model: invoice.review.model,
        reviewedAt: invoice.review.reviewedAt,
        summary: invoice.review.summary,
        recommendationReason: invoice.review.recommendationReason,
        confidenceScore: invoice.review.confidenceScore,
      }),
    ),
  );
}

function normalizePrivateKey(value: string | undefined) {
  const key = value?.trim();

  if (!key) return undefined;
  if (/^0x[a-fA-F0-9]{64}$/.test(key)) return key as Hex;
  if (/^[a-fA-F0-9]{64}$/.test(key)) return `0x${key}` as Hex;

  return undefined;
}
