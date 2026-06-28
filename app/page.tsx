import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Banknote,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileSearch,
  Gauge,
  Layers3,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LiveMetrics } from "@/components/LiveMetrics";

const confidenceItems = [
  "Built for Arc stablecoin workflows",
  "Circle-ready payment architecture",
  "Arcscan-ready receipts",
  "No real funds moved in demo mode",
];

const reviewLenses = [
  {
    title: "Invoice clarity",
    body: "Checks whether the work, scope, amount, due date, and proof links are specific enough for approval.",
    icon: FileSearch,
  },
  {
    title: "Wallet confidence",
    body: "Validates recipient wallet format and highlights payment-risk notes before anyone approves USDC.",
    icon: WalletCards,
  },
  {
    title: "Decision memory",
    body: "Keeps every approval, rejection, info request, and simulated receipt attached to the vendor record.",
    icon: ClipboardCheck,
  },
];

const operatingSteps = [
  ["01", "Intake", "Vendor details, USDC amount, wallet, due date, note, and evidence are captured in one packet."],
  ["02", "Review", "The AI-style reviewer produces a summary, gaps, wallet notes, risks, and recommendation."],
  ["03", "Decision", "Finance can approve, reject, request more info, or mark the invoice as paid."],
  ["04", "Receipt", "A simulated transaction hash models the future Arcscan-verifiable payment trail."],
];

const cockpitRows = [
  ["Vendor", "Ledgerline Security"],
  ["Amount", "300 USDC"],
  ["Recommendation", "Request info"],
  ["Wallet check", "EVM format valid"],
];

export default function Home() {
  return (
    <div className="overflow-hidden">
      <section className="relative border-b border-sky-100/80">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,rgba(219,234,254,0.9),rgba(255,255,255,0.5)_46%,rgba(186,230,253,0.48))]" />
        <div className="shell grid min-h-[calc(100vh-4rem)] items-center gap-12 py-14 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="relative size-14 overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
                <Image
                  src="/brand/arcinvoice-mark.png"
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                  priority
                />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-950">ArcInvoice</p>
                <p className="text-sm text-sky-700">arcinvoiceapp.xyz</p>
              </div>
            </div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/75 px-3 py-2 text-sm font-semibold text-sky-700 shadow-sm">
              <Sparkles size={16} aria-hidden />
              AI payment ops for Arc teams
            </div>
            <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-normal text-slate-950 md:text-7xl">
              Clear every invoice before USDC leaves the wallet.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              ArcInvoice gives builders a calm review desk for vendor payments:
              AI-style invoice checks, recipient wallet review, approval decisions,
              and simulated USDC receipts in one flow.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/demo"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[linear-gradient(135deg,#1d4ed8_0%,#0284c7_58%,#38bdf8_100%)] px-5 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(2,132,199,0.25)] transition hover:brightness-105"
              >
                Review an invoice
                <ArrowRight size={18} aria-hidden />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center justify-center rounded-md border border-sky-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-sky-50 hover:text-sky-700"
              >
                Open payment desk
              </Link>
            </div>
            <div className="mt-8 grid max-w-2xl gap-2 sm:grid-cols-2">
              {confidenceItems.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-lg border border-sky-100 bg-white/72 px-3 py-2 text-sm text-slate-600 shadow-sm"
                >
                  <CheckCircle2 size={16} className="shrink-0 text-sky-500" aria-hidden />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <InvoiceDeskPreview />
        </div>
      </section>

      <section className="shell py-16">
        <SectionHeader
          eyebrow="Review desk"
          title="A finance workflow that feels less like a form and more like a control room."
          description="The goal is not to automate judgment away. It is to put the right facts in front of the approver before payment settlement."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {reviewLenses.map((item) => (
            <FeatureCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="border-y border-sky-100 bg-white/54">
        <div className="shell grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeader
            eyebrow="Approval packet"
            title="One packet for every payment decision."
            description="Vendor context, requested amount, wallet status, risk notes, missing information, and simulated receipt history stay together."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SignalCard icon={BrainCircuit} label="AI review" value="Recommendation and reasoning" />
            <SignalCard icon={ShieldCheck} label="Risk posture" value="Low, medium, or high" />
            <SignalCard icon={Banknote} label="USDC exposure" value="Pending, approved, paid" />
            <SignalCard icon={ReceiptText} label="Receipt trail" value="Arcscan-ready by design" />
          </div>
        </div>
      </section>

      <section className="shell py-16">
        <SectionHeader
          eyebrow="Operating model"
          title="From vendor ask to payment record."
          description="A simple approval sequence that can stay mocked today and later connect to Arc Testnet, Circle Wallets, and USDC contracts."
        />
        <div className="mt-8 grid gap-4 lg:grid-cols-4">
          {operatingSteps.map(([number, title, body]) => (
            <div key={title} className="rounded-xl border border-sky-100 bg-white/78 p-5 shadow-sm">
              <p className="text-sm font-semibold text-sky-600">{number}</p>
              <h3 className="mt-4 text-lg font-semibold text-slate-950">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-sky-100 bg-[linear-gradient(180deg,rgba(239,246,255,0.75),rgba(255,255,255,0.88))]">
        <div className="shell py-16">
          <SectionHeader
            eyebrow="Live pulse"
            title="The demo state updates as reviewers work."
            description="Metrics are read from the ArcInvoice API, so the landing page reflects submitted invoices, risk events, decisions, and simulated receipts."
          />
          <LiveMetrics />
        </div>
      </section>

      <section className="shell py-16">
        <div className="grid gap-8 rounded-2xl border border-sky-100 bg-white/82 p-6 shadow-[0_24px_70px_rgba(14,116,144,0.12)] lg:grid-cols-[0.9fr_1.1fr] lg:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-600">
              Why this exists
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-slate-950">
              Stablecoin payments need a pre-flight checklist.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Teams should not approve vendor USDC payments from scattered chat
              messages, unclear invoices, and pasted wallet addresses. ArcInvoice
              creates the approval surface that comes before settlement.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Proof icon={Gauge} text="Keep payment risk visible before money moves." />
            <Proof icon={WalletCards} text="Verify recipient wallets before payment approval." />
            <Proof icon={Layers3} text="Separate mock mode from future Arc/Circle integration." />
            <Proof icon={Clock3} text="Make recent decisions and receipt history easy to scan." />
          </div>
        </div>
      </section>
    </div>
  );
}

function InvoiceDeskPreview() {
  return (
    <div className="relative">
      <div className="absolute -left-8 top-10 h-44 w-44 rounded-full bg-sky-300/32 blur-3xl" />
      <div className="absolute -right-8 bottom-6 h-56 w-56 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="relative rounded-3xl border border-white/80 bg-white/72 p-4 shadow-[0_28px_80px_rgba(14,116,144,0.18)] backdrop-blur">
        <div className="mb-4 overflow-hidden rounded-2xl border border-sky-100 bg-white">
          <Image
            src="/brand/arcinvoice-wide.png"
            alt="ArcInvoice"
            width={2048}
            height={680}
            className="h-auto w-full"
            priority
          />
        </div>
        <div className="rounded-2xl border border-sky-100 bg-[linear-gradient(160deg,#ffffff_0%,#eff8ff_55%,#dff3ff_100%)] p-5">
          <div className="flex items-start justify-between gap-4 border-b border-sky-100 pb-5">
            <div>
              <p className="text-sm font-semibold text-sky-600">Invoice clearance packet</p>
              <h2 className="mt-1 text-2xl font-semibold text-slate-950">
                Smart contract audit notes
              </h2>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
              Needs info
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {cockpitRows.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-sky-100 bg-white/78 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  {label}
                </p>
                <p className="mt-2 font-semibold text-slate-950">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-sky-100 bg-white/78 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold text-slate-950">Reviewer summary</p>
              <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700">
                76% confidence
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Wallet format is valid, but the invoice needs a final report link
              before a 300 USDC payment should be approved.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <ActionPill label="Request info" tone="blue" />
            <ActionPill label="Approve" tone="green" />
            <ActionPill label="Reject" tone="slate" />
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
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">{eyebrow}</p>
      <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-normal text-slate-950">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

function FeatureCard({
  title,
  body,
  icon: Icon,
}: {
  title: string;
  body: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-sky-100 bg-white/78 p-6 shadow-sm">
      <span className="grid size-12 place-items-center rounded-xl border border-sky-100 bg-sky-50 text-sky-600">
        <Icon size={22} aria-hidden />
      </span>
      <h3 className="mt-5 text-xl font-semibold text-slate-950">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
    </div>
  );
}

function SignalCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-sky-100 bg-white/78 p-5 shadow-sm">
      <Icon className="text-sky-600" size={24} aria-hidden />
      <p className="mt-4 text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function Proof({
  icon: Icon,
  text,
}: {
  icon: LucideIcon;
  text: string;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-sky-100 bg-sky-50/70 p-4">
      <Icon className="mt-0.5 shrink-0 text-sky-600" size={20} aria-hidden />
      <p className="text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

function ActionPill({ label, tone }: { label: string; tone: "blue" | "green" | "slate" }) {
  const className =
    tone === "blue"
      ? "border-sky-200 bg-sky-50 text-sky-700"
      : tone === "green"
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-slate-200 bg-slate-50 text-slate-600";

  return (
    <div className={`rounded-xl border px-3 py-2 text-center text-sm font-semibold ${className}`}>
      {label}
    </div>
  );
}
