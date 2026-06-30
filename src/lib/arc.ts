export const arcConfig = {
  mockMode: process.env.NEXT_PUBLIC_MOCK_MODE !== "false",
  chainId: Number(process.env.NEXT_PUBLIC_ARC_CHAIN_ID ?? "5042002"),
  rpcUrl:
    process.env.NEXT_PUBLIC_ARC_RPC_URL ?? "https://rpc.testnet.arc.network",
  explorerUrl:
    process.env.NEXT_PUBLIC_ARC_EXPLORER_URL ?? "https://testnet.arcscan.app",
  usdcAddress: process.env.NEXT_PUBLIC_USDC_ADDRESS ?? "",
};

export function buildArcscanTxUrl(txHash: string) {
  return `${arcConfig.explorerUrl.replace(/\/$/, "")}/tx/${txHash}`;
}

export function buildArcscanAddressUrl(address: string) {
  return `${arcConfig.explorerUrl.replace(/\/$/, "")}/address/${address}`;
}
