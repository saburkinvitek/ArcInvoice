import { readFileSync } from "node:fs";
import { createPublicClient, createWalletClient, defineChain, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import path from "node:path";

const artifactPath = path.join(
  process.cwd(),
  "artifacts",
  "ArcInvoiceReceiptRegistry.json",
);
const artifact = JSON.parse(readFileSync(artifactPath, "utf8"));
const privateKey = normalizePrivateKey(process.env.ARCINVOICE_DEPLOYER_PRIVATE_KEY);

if (!privateKey) {
  throw new Error("ARCINVOICE_DEPLOYER_PRIVATE_KEY is required.");
}

const rpcUrl = process.env.NEXT_PUBLIC_ARC_RPC_URL ?? "https://rpc.testnet.arc.network";
const chainId = Number(process.env.NEXT_PUBLIC_ARC_CHAIN_ID ?? "5042002");
const explorerUrl =
  process.env.NEXT_PUBLIC_ARC_EXPLORER_URL ?? "https://testnet.arcscan.app";
const account = privateKeyToAccount(privateKey);
const chain = defineChain({
  id: chainId,
  name: "Arc Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "Arc Testnet ETH",
    symbol: "ETH",
  },
  rpcUrls: {
    default: {
      http: [rpcUrl],
    },
  },
});
const publicClient = createPublicClient({
  chain,
  transport: http(rpcUrl),
});
const walletClient = createWalletClient({
  account,
  chain,
  transport: http(rpcUrl),
});

console.log(`Deploying ArcInvoiceReceiptRegistry from ${account.address}...`);

const hash = await walletClient.deployContract({
  abi: artifact.abi,
  bytecode: artifact.bytecode,
  account,
});
const receipt = await publicClient.waitForTransactionReceipt({ hash });

if (receipt.status !== "success") {
  throw new Error(`Deployment reverted: ${hash}`);
}

console.log(`Receipt registry deployed: ${receipt.contractAddress}`);
console.log(`Deployment tx: ${explorerUrl.replace(/\/$/, "")}/tx/${hash}`);
console.log("");
console.log("Add this to production env:");
console.log(`NEXT_PUBLIC_RECEIPT_REGISTRY_ADDRESS=${receipt.contractAddress}`);
console.log("ARCINVOICE_REGISTRY_RECORDER_PRIVATE_KEY=<recorder private key>");

function normalizePrivateKey(value) {
  const key = value?.trim();

  if (!key) return undefined;
  if (/^0x[a-fA-F0-9]{64}$/.test(key)) return key;
  if (/^[a-fA-F0-9]{64}$/.test(key)) return `0x${key}`;

  throw new Error("ARCINVOICE_DEPLOYER_PRIVATE_KEY must be a 32-byte hex key.");
}
