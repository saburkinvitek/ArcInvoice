import { http, createConfig } from "wagmi";
import { defineChain } from "viem";
import { arcConfig } from "@/lib/arc";

export const arcTestnet = defineChain({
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
  blockExplorers: {
    default: {
      name: "Arcscan",
      url: arcConfig.explorerUrl,
    },
  },
});

export const wagmiConfig = createConfig({
  chains: [arcTestnet],
  ssr: true,
  transports: {
    [arcTestnet.id]: http(arcConfig.rpcUrl),
  },
});
