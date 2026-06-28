# ArcInvoice

ArcInvoice is an AI-powered invoice review and USDC payment approval tool for teams building on Arc.

Production domain target: `arcinvoiceapp.xyz`.

## Problem

Teams paying vendors in stablecoins need a clear approval workflow before funds move: invoice completeness, recipient wallet checks, risk notes, and a receipt trail that finance and engineering teams can both understand.

## Solution

ArcInvoice provides a polished mock workflow for AI invoice review before USDC settlement. A user submits an invoice, receives an AI-style review, verifies recipient wallet details, makes a payment decision, and tracks simulated USDC payment receipts.

## Why Arc

ArcInvoice is built for Arc stablecoin workflows. The demo keeps the application structure ready for Arc Testnet, Arc RPC configuration, and Arcscan-ready receipts without moving real funds.

## Why USDC

USDC is the settlement unit for the demo because it is familiar to finance teams and maps cleanly to Circle-ready payment architecture.

## How It Works

Vendor submits invoice
↓
AI reviews invoice completeness and wallet risk
↓
Team approves, rejects, or requests more info
↓
USDC payment receipt is created
↓
Dashboard tracks payment history and vendor risk

## Demo Flow

1. Open `/` to see the product narrative.
2. Go to `/invoices/new` and submit a vendor invoice.
3. Review the generated AI-style assessment on `/invoices/[id]`.
4. Approve, reject, request info, or mark the invoice as paid.
5. Open `/dashboard` for metrics, recent decisions, and simulated payment receipts.
6. Open `/vendors` to review vendor-level risk and payment history.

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
- Mock AI review logic in `src/lib/mockReview.ts`.
- API-backed demo persistence through Next route handlers in `app/api`.
- File-backed VPS storage through `src/lib/serverDb.ts`, controlled by `ARCINVOICE_DATA_FILE`.
- Browser `localStorage` fallback in `src/lib/storage.ts` when the API is unavailable.
- Arc environment configuration in `src/lib/arc.ts`.
- Modular UI and product components in `src/components`.
- Styling with Tailwind CSS and shadcn/ui-inspired local primitives.
- viem/wagmi dependencies are included so wallet and chain integration can be added without changing the app structure.

## Mock Mode

The current version is a demo. No real funds are moved. Payment receipts are simulated with fake transaction hashes and Arcscan-style links.

Mock mode is controlled by:

```bash
NEXT_PUBLIC_MOCK_MODE=true
```

## Future Arc/Circle Integration

The code is structured so future work can add:

- Arc Testnet reads and writes through `viem` or `wagmi`.
- USDC token contract calls.
- Circle Wallets or Circle payment tooling.
- Arcscan-verifiable transaction receipts.
- Server-side persistence and authenticated team workflows.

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
NEXT_PUBLIC_CIRCLE_API_KEY=
NEXT_PUBLIC_SITE_URL=https://arcinvoiceapp.xyz
ARCINVOICE_DATA_FILE=.data/arcinvoice-db.json
PORT=3020
HOSTNAME=127.0.0.1
```

## API

- `GET /api/health` checks service health.
- `GET /api/invoices` lists invoices.
- `POST /api/invoices` creates an invoice and generates a mock review.
- `GET /api/invoices/:id` reads one invoice.
- `PATCH /api/invoices/:id` updates status and creates a simulated receipt when approved or paid.
- `GET /api/receipts` lists simulated payment receipts.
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
