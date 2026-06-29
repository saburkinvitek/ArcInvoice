module.exports = {
  apps: [
    {
      name: "arcinvoice",
      script: "npm",
      args: "start",
      cwd: __dirname,
      env: {
        NODE_ENV: "production",
        NEXT_PUBLIC_MOCK_MODE: "true",
        NEXT_PUBLIC_ARC_CHAIN_ID: "5042002",
        NEXT_PUBLIC_ARC_RPC_URL: "https://rpc.testnet.arc.network",
        NEXT_PUBLIC_ARC_EXPLORER_URL: "https://testnet.arcscan.app",
        NEXT_PUBLIC_SITE_URL: "https://arcinvoiceapp.xyz",
        ARCINVOICE_DATA_FILE: ".data/arcinvoice-db.json",
        ARCINVOICE_SQLITE_FILE: ".data/arcinvoice.sqlite",
        ...(process.env.NEXT_PUBLIC_USDC_ADDRESS
          ? { NEXT_PUBLIC_USDC_ADDRESS: process.env.NEXT_PUBLIC_USDC_ADDRESS }
          : {}),
        ...(process.env.ARCINVOICE_ADMIN_PASSWORD
          ? { ARCINVOICE_ADMIN_PASSWORD: process.env.ARCINVOICE_ADMIN_PASSWORD }
          : {}),
        ...(process.env.ARCINVOICE_ADMIN_SECRET
          ? { ARCINVOICE_ADMIN_SECRET: process.env.ARCINVOICE_ADMIN_SECRET }
          : {}),
        PORT: "3020",
        HOSTNAME: "127.0.0.1",
      },
    },
  ],
};
