# ArcInvoice

ArcInvoice is an AI-powered invoice review and USDC payment approval tool for teams building on Arc.

Production domain target: `arcinvoiceapp.xyz`.

## Problem

Teams paying vendors in stablecoins need a clear approval workflow before funds move: invoice completeness, recipient wallet checks, risk notes, and a receipt trail that finance and engineering teams can both understand.

## Solution

ArcInvoice provides a polished workflow for AI invoice review before USDC settlement. A user submits an invoice, receives an automated readiness decision, verifies recipient wallet details, and can record an Arc Testnet USDC settlement receipt when a wallet transaction succeeds.

## Why Arc

ArcInvoice is built for Arc stablecoin workflows. The demo keeps the application structure ready for Arc Testnet, Arc RPC configuration, ERC-20 USDC transfers, and Arcscan-ready receipts.

## Why USDC

USDC is the settlement unit for the demo because it is familiar to finance teams and maps cleanly to Circle-ready payment architecture.

## How It Works

Vendor submits invoice
↓
AI reviews invoice completeness and wallet risk
↓
AI approves, rejects, or requests more info
↓
USDC settlement receipt is recorded after a testnet transaction
↓
Dashboard tracks payment history and vendor risk

## Demo Flow

1. Open `/` to see the product narrative.
2. Go to `/invoices/new` and submit a vendor invoice.
3. Review the generated OpenAI-backed assessment on `/invoices/[id]`.
4. ArcInvoice automatically classifies the invoice as approved, needs info, or rejected.
5. If `NEXT_PUBLIC_USDC_ADDRESS` is configured, connect a wallet and settle AI-approved invoices on Arc Testnet.
6. Copy the public invoice link from `/invoices/[id]` or open `/pay/[id]` to view the read-only invoice packet.
7. Open `/dashboard` for metrics, recent decisions, and payment receipts.
8. Open `/vendors` to review vendor-level risk and payment history.

## Screenshots

Add screenshots after deploying or running the demo locally:

- Home page
- Invoice submission
- Invoice detail review
- USDC dashboard
- Vendor profile list

## Brand Assets

- Logo mark: `public/brand/arcinvoice-mark.png`
- Wide brand/social preview: `public/brand/arcinvoice-wide.png`
- Favicon: `public/brand/favicon-32.png`
- PWA icons: `public/brand/icon-192.png`, `public/brand/icon-512.png`

## Architecture

- Next.js App Router for page routing.
- TypeScript models in `src/lib/types.ts`.
- OpenAI-backed server review in `src/lib/openaiReview.ts`, with deterministic fallback rules in `src/lib/mockReview.ts`.
- API-backed persistence through Next route handlers in `app/api`.
- SQLite-backed VPS storage through `src/lib/serverDb.ts`, controlled by `ARCINVOICE_SQLITE_FILE`.
- One-time migration from the legacy JSON file configured by `ARCINVOICE_DATA_FILE`.
- Signed admin cookie sessions for manual override and demo reset.
- Browser `localStorage` fallback in `src/lib/storage.ts` when the API is unavailable.
- Arc environment configuration in `src/lib/arc.ts`.
- Modular UI and product components in `src/components`.
- Styling with Tailwind CSS and shadcn/ui-inspired local primitives.
- viem/wagmi power injected wallet connect, Arc Testnet network checks, and ERC-20 USDC settlement.
- Server-side settlement verification checks Arc RPC receipts before marking an invoice paid.
- Optional Arc Testnet receipt registry contract anchors verified payment receipts on-chain after server-side settlement verification.

## Mock Mode

ArcInvoice no longer creates fake payment hashes when an invoice is approved. Payment receipts are created only after the server verifies that the submitted transaction hash contains the expected USDC transfer on Arc Testnet.

Mock mode is controlled by:

```bash
NEXT_PUBLIC_MOCK_MODE=true
```

## OpenAI Review

Invoice creation uses `OPENAI_API_KEY` on the server when it is configured. If the key is missing, the OpenAI request fails, or the model returns an invalid response, ArcInvoice falls back to local review rules so invoice submission still works.

```bash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.5
```

The OpenAI key must stay server-side only. Do not expose it as a `NEXT_PUBLIC_` variable.

## Admin Mode

Normal invoice decisions are made automatically by the AI review rules. Manual override and demo reset require an admin session.
Set these variables in production:

```bash
ARCINVOICE_ADMIN_PASSWORD=
ARCINVOICE_ADMIN_SECRET=
```

Then sign in at `/admin` only when you need to override an AI decision or reset the demo. Public invoice pages under `/pay/[id]` remain read-only.

## Arc/Circle Integration

The code is structured so future work can add:

- production USDC contract configuration.
- Circle Wallets or Circle payment tooling.
- authenticated team workflows.

## On-chain Receipt Registry

ArcInvoice includes an optional `ArcInvoiceReceiptRegistry` contract. It does not hold funds and is not an escrow. It records a verified receipt anchor after ArcInvoice has already verified the USDC transfer through Arc RPC.

Recorded fields:

- hashed invoice id.
- payer wallet.
- vendor wallet.
- USDC token address.
- amount.
- payment transaction hash.
- AI review hash.
- recorder address.
- on-chain timestamp.

Compile the contract:

```bash
npm run contracts:compile
```

Deploy to Arc Testnet:

```bash
ARCINVOICE_DEPLOYER_PRIVATE_KEY=... npm run contracts:deploy:receipt-registry
```

After deployment, add the registry address and recorder key to production:

```bash
NEXT_PUBLIC_RECEIPT_REGISTRY_ADDRESS=
NEXT_PUBLIC_RECEIPT_REGISTRY_DEPLOY_TX=
ARCINVOICE_REGISTRY_RECORDER_PRIVATE_KEY=
```

The recorder key must be authorized by the registry owner. By default, the deployer is authorized. For production, prefer a separate recorder wallet with limited funds and keep the owner wallet offline.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
```

## Environment

Copy `.env.example` to `.env.local` when you are ready to configure an integration:

```bash
NEXT_PUBLIC_MOCK_MODE=true
NEXT_PUBLIC_ARC_CHAIN_ID=5042002
NEXT_PUBLIC_ARC_RPC_URL=https://rpc.testnet.arc.network
NEXT_PUBLIC_ARC_EXPLORER_URL=https://testnet.arcscan.app
NEXT_PUBLIC_USDC_ADDRESS=
NEXT_PUBLIC_RECEIPT_REGISTRY_ADDRESS=
NEXT_PUBLIC_RECEIPT_REGISTRY_DEPLOY_TX=
NEXT_PUBLIC_CIRCLE_API_KEY=
NEXT_PUBLIC_SITE_URL=https://arcinvoiceapp.xyz
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.5
ARCINVOICE_REGISTRY_RECORDER_PRIVATE_KEY=
ARCINVOICE_ADMIN_PASSWORD=
ARCINVOICE_ADMIN_SECRET=
ARCINVOICE_DATA_FILE=.data/arcinvoice-db.json
ARCINVOICE_SQLITE_FILE=.data/arcinvoice.sqlite
PORT=3020
HOSTNAME=127.0.0.1
```

## API

- `GET /api/health` checks service health.
- `GET /api/admin/session` reads admin session state.
- `POST /api/admin/session` signs in with `ARCINVOICE_ADMIN_PASSWORD`.
- `DELETE /api/admin/session` clears the admin session.
- `GET /api/invoices` lists invoices.
- `POST /api/invoices` creates an invoice and generates an OpenAI review with rules fallback.
- `GET /api/invoices/:id` reads one invoice.
- `PATCH /api/invoices/:id` records wallet settlement for approved invoices only after server-side USDC transfer verification, or updates status as an admin-only manual override.
- `GET /api/receipts` lists payment receipts.
- `GET /api/vendors` lists aggregated vendor risk profiles.

## VPS Deployment

The app is ready to run behind nginx on the same VPS as another Arc project.

```bash
npm install
npm run build
pm2 start ecosystem.config.cjs
pm2 save
```

Use `deploy/nginx.arcinvoice.example.conf` as the nginx starting point. It is prefilled for `arcinvoiceapp.xyz` and `www.arcinvoiceapp.xyz`.

DNS records required before public HTTPS can be issued:

```txt
arcinvoiceapp.xyz      A      109.206.243.135
www.arcinvoiceapp.xyz  A      109.206.243.135
```

After DNS points to the VPS, `deploy/arcinvoice-enable-https.sh` can issue and install the nginx TLS certificate with certbot.
