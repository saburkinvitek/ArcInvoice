import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  DatabaseZap,
  FileSearch,
  Gauge,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LiveMetrics } from "@/components/LiveMetrics";

const productPills = [
  "AI review with rules fallback",
  "Recipient wallet verification",
  "Arc Testnet USDC settlement",
  "On-chain receipt registry",
];

const reviewChecks = [
  {
    title: "Invoice completeness",
    body: "Checks vendor identity, scope, amount, due date, proof links, notes, and missing approval context.",
    icon: FileSearch,
  },
  {
    title: "Wallet readiness",
    body: "Validates recipient wallet format, network compatibility, and ownership concerns before settlement.",
    icon: WalletCards,
  },
  {
    title: "Settlement recommendation",
    body: "Returns blockers, warnings, confidence score, and a clear approve or request-info decision.",
    icon: BrainCircuit,
  },
];

const processSteps = [
  {
    number: "01",
    title: "AI review",
    summary: "Summary, scores, blockers",
    body: "OpenAI reviews the invoice packet and separates missing proof from non-blocking warnings.",
    icon: BrainCircuit,
  },
  {
    number: "02",
    title: "Wallet check",
    summary: "Recipient and network readiness",
    body: "The wallet address, Arc Testnet context, and vendor ownership questions stay visible before payment.",
    icon: WalletCards,
  },
  {
    number: "03",
    title: "USDC settlement",
    summary: "Connected wallet payment flow",
    body: "Approved invoices can move into a wallet-signed testnet USDC transfer without hiding the review state.",
    icon: Banknote,
  },
  {
    number: "04",
    title: "Registry receipt",
    summary: "On-chain payment anchor",
    body: "Verified payment receipts can be anchored to the ArcInvoice registry and opened on Arcscan.",
    icon: DatabaseZap,
  },
];

const previewMetrics = [
  ["Vendor", "Blue Orbit Design Lab"],
  ["Amount", "42.50 USDC"],
  ["Network", "Arc Testnet"],
  ["Decision", "Request info"],
];

export default function Home() {
  return (
    <div className="overflow-hidden">
      <section className="relative border-b border-sky-100/80">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_52%_-10%,rgba(56,189,248,0.22),transparent_35%),linear-gradient(180deg,rgba(255,255,255,0.78),rgba(239,248,255,0.62))]" />
        <div className="landing-shell grid min-h-[calc(100vh-4rem)] items-center gap-10 py-12 lg:grid-cols-[0.88fr_1.12fr] lg:py-14">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-md border border-sky-200/80 bg-white/82 px-3 py-2 text-sm font-semibold text-sky-700 shadow-[var(--ai-shadow-sm)]">
              <ShieldCheck size={16} aria-hidden />
              Built for Arc stablecoin payment operations
            </div>

            <h1
              aria-label="Review invoices. Verify wallets. Settle in USDC."
              className="w-full max-w-[34rem] text-[clamp(3.05rem,5vw,4.1rem)] font-semibold leading-[1.03] text-slate-950"
            >
              <span className="block whitespace-nowrap tracking-[-0.045em] [word-spacing:0.02em]">
                Review invoices
              </span>
              <span className="block whitespace-nowrap tracking-[-0.03em] text-sky-700 [word-spacing:0.04em]">
                Verify wallets
              </span>
              <span className="block whitespace-nowrap tracking-[-0.045em] [word-spacing:0.02em]">
                Settle in USDC
              </span>
            </h1>

            <p className="mt-6 max-w-[34rem] text-lg leading-8 text-slate-600">
              ArcInvoice turns vendor invoices into payment-ready decisions
              with AI review, wallet checks, Arc Testnet USDC settlement, and
              verifiable receipt anchoring.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/invoices/new"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[linear-gradient(135deg,#1d4ed8_0%,#0284c7_56%,#38bdf8_100%)] px-5 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(2,132,199,0.25)] transition hover:-translate-y-0.5 hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                Review an invoice
                <ArrowRight
                  size={18}
                  className="transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
              <Link
                href="/registry"
                className="inline-flex h-11 items-center justify-center rounded-md border border-sky-200 bg-white/88 px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-50 hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
              >
                View receipt registry
              </Link>
            </div>

            <div className="mt-7 flex max-w-2xl flex-wrap gap-2">
              {productPills.map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-2 rounded-md border border-sky-100 bg-white/78 px-3 py-2 text-sm font-medium text-slate-600 shadow-sm"
                >
                  <CheckCircle2 size={15} className="text-sky-500" aria-hidden />
                  {pill}
                </span>
              ))}
            </div>
          </div>

          <ProductPreview />
        </div>
      </section>

      <section className="landing-shell py-14 md:py-16">
        <SectionHeader
          eyebrow="Review checks"
          title="Turn every invoice into a structured payment decision."
          description="ArcInvoice separates what is complete, what is risky, what is missing, and what should happen before funds leave the wallet."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {reviewChecks.map((check) => (
            <ReviewCheckCard key={check.title} {...check} />
          ))}
        </div>
      </section>

      <section className="border-y border-sky-100/80 bg-white/58">
        <div className="landing-shell grid gap-10 py-14 md:py-16 lg:grid-cols-[0.78fr_1.22fr]">
          <SectionHeader
            eyebrow="Payment path"
            title="From invoice intake to a verifiable Arcscan trail."
            description="Each step can be reviewed independently, so teams understand the payment state before and after settlement."
          />
          <div className="relative grid gap-4 sm:grid-cols-2">
            <div className="pointer-events-none absolute left-1/2 top-8 hidden h-[calc(100%-4rem)] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-sky-200 to-transparent lg:block" />
            <div className="pointer-events-none absolute left-8 top-1/2 hidden h-px w-[calc(100%-4rem)] -translate-y-1/2 bg-gradient-to-r from-transparent via-sky-200 to-transparent lg:block" />
            {processSteps.map((step) => (
              <ProcessCard key={step.title} {...step} />
            ))}
          </div>
        </div>
      </section>

      <section className="landing-shell py-14 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="rounded-lg border border-sky-100 bg-white/84 p-6 shadow-[var(--ai-shadow-md)]">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-md border border-sky-100 bg-sky-50 text-sky-600">
                <Gauge size={20} aria-hidden />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">
                  Live dashboard
                </p>
                <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-[-0.01em] text-slate-950">
                  Review activity stays visible as invoices move through the flow.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                  The demo state is read from the ArcInvoice API, so the page
                  reflects submitted invoices, risk events, approved spend, and
                  payment receipts.
                </p>
              </div>
            </div>
          </div>
          <LiveMetrics />
        </div>
      </section>

      <section className="border-t border-sky-100 bg-white/58">
        <div className="landing-shell grid gap-8 py-14 md:py-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">
              Why it matters
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-0.01em] text-slate-950 md:text-4xl">
              Stablecoin payments need a review layer before signing.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
              A wallet transfer is easy to sign and hard to undo. ArcInvoice
              keeps invoice facts, AI recommendations, wallet risk, payment
              transactions, and registry anchors together in one inspectable
              payment record.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ProofPoint icon={CircleAlert} text="Surface blockers before a payer signs." />
            <ProofPoint icon={WalletCards} text="Keep recipient wallet context attached." />
            <ProofPoint icon={ReceiptText} text="Connect payment txs to receipt anchors." />
            <ProofPoint icon={DatabaseZap} text="Make paid invoices Arcscan-verifiable." />
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="relative">
      <div className="absolute inset-x-6 -top-8 -z-10 h-24 rounded-lg bg-gradient-to-r from-sky-200/50 via-blue-200/40 to-cyan-100/50 blur-2xl" />
      <div className="rounded-lg border border-white/90 bg-white/74 p-3 shadow-[var(--ai-shadow-lg)] backdrop-blur">
        <div className="overflow-hidden rounded-md border border-sky-100 bg-white">
          <Image
            src="/brand/arcinvoice-wide.png"
            alt="ArcInvoice payment review preview"
            width={2048}
            height={680}
            className="h-auto w-full"
            priority
          />
        </div>

        <div className="mt-3 rounded-md border border-sky-100 bg-[linear-gradient(180deg,#ffffff_0%,#f4fbff_100%)]">
          <div className="flex flex-col gap-4 border-b border-sky-100 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-sky-700">
                <Sparkles size={16} aria-hidden />
                AI review packet
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.01em] text-slate-950">
                Landing page delivery invoice
              </h2>
            </div>
            <span className="inline-flex w-fit items-center rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-700">
              Request info
            </span>
          </div>

          <div className="p-5">
            <div className="grid gap-3 sm:grid-cols-4">
              {previewMetrics.map(([label, value]) => (
                <div
                  key={label}
                  className="min-w-0 rounded-md border border-sky-100 bg-white/82 p-3 shadow-sm"
                >
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {label}
                  </p>
                  <p className="break-anywhere mt-2 text-sm font-semibold text-slate-950">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-md border border-sky-100 bg-sky-50/64 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-slate-950">Reviewer summary</p>
                <span className="w-fit rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-sky-700">
                  82% confidence
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Wallet format and amount are valid. Settlement should wait
                until delivery evidence and wallet ownership are confirmed.
              </p>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <PreviewAction label="Request proof" tone="blue" />
              <PreviewAction label="Verify wallet" tone="green" />
              <PreviewAction label="Anchor receipt" tone="slate" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">
        {eyebrow}
      </p>
      <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-[-0.01em] text-slate-950 md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
        {description}
      </p>
    </div>
  );
}

function ReviewCheckCard({
  title,
  body,
  icon: Icon,
}: {
  title: string;
  body: string;
  icon: LucideIcon;
}) {
  return (
    <div className="group flex min-h-64 flex-col rounded-lg border border-sky-100 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(240,249,255,0.72))] p-6 shadow-[var(--ai-shadow-sm)] transition duration-200 hover:-translate-y-1 hover:border-sky-200 hover:shadow-[var(--ai-shadow-md)]">
      <span className="grid size-12 place-items-center rounded-md border border-sky-100 bg-white text-sky-600 shadow-sm transition group-hover:border-sky-200 group-hover:bg-sky-50">
        <Icon size={22} aria-hidden />
      </span>
      <div className="mt-auto pt-8">
        <h3 className="text-xl font-semibold tracking-[-0.01em] text-slate-950">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
      </div>
    </div>
  );
}

function ProcessCard({
  number,
  title,
  summary,
  body,
  icon: Icon,
}: {
  number: string;
  title: string;
  summary: string;
  body: string;
  icon: LucideIcon;
}) {
  return (
    <div className="relative rounded-lg border border-sky-100 bg-white/86 p-5 shadow-[var(--ai-shadow-sm)]">
      <div className="flex items-start justify-between gap-4">
        <span className="text-sm font-semibold text-sky-600">{number}</span>
        <span className="grid size-10 place-items-center rounded-md border border-sky-100 bg-sky-50 text-sky-600">
          <Icon size={19} aria-hidden />
        </span>
      </div>
      <h3 className="mt-5 text-xl font-semibold tracking-[-0.01em] text-slate-950">
        {title}
      </h3>
      <p className="mt-1 text-sm font-semibold text-sky-700">{summary}</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
    </div>
  );
}

function ProofPoint({
  icon: Icon,
  text,
}: {
  icon: LucideIcon;
  text: string;
}) {
  return (
    <div className="flex min-h-24 gap-3 rounded-lg border border-sky-100 bg-white/80 p-4 shadow-sm">
      <span className="grid size-9 shrink-0 place-items-center rounded-md border border-sky-100 bg-sky-50 text-sky-600">
        <Icon size={18} aria-hidden />
      </span>
      <p className="self-center text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

function PreviewAction({
  label,
  tone,
}: {
  label: string;
  tone: "blue" | "green" | "slate";
}) {
  const className =
    tone === "blue"
      ? "border-sky-200 bg-sky-50 text-sky-700"
      : tone === "green"
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-slate-200 bg-slate-50 text-slate-600";

  return (
    <div className={`rounded-md border px-3 py-2 text-center text-sm font-semibold ${className}`}>
      {label}
    </div>
  );
}
