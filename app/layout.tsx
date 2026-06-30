import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Github, Twitter } from "lucide-react";
import { DemoActions } from "@/components/DemoActions";
import { Providers } from "./providers";
import "./globals.css";

const githubUrl = "https://github.com/saburkinvitek/ArcInvoice";
const xUrl = "https://x.com/ArcInvoice";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://arcinvoiceapp.xyz"),
  title: "ArcInvoice",
  description:
    "OpenAI-backed invoice review, Arc Testnet USDC settlement checks, and on-chain receipt registry for Arc teams.",
  icons: {
    icon: "/brand/favicon-32.png",
    apple: "/brand/apple-touch-icon.png",
  },
  openGraph: {
    title: "ArcInvoice",
    description: "AI invoice review before Arc Testnet USDC settlement.",
    url: "/",
    siteName: "ArcInvoice",
    images: [
      {
        url: "/brand/arcinvoice-wide.png",
        width: 2048,
        height: 680,
        alt: "ArcInvoice brand preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ArcInvoice",
    description: "AI invoice review before Arc Testnet USDC settlement.",
    images: ["/brand/arcinvoice-wide.png"],
    creator: "@ArcInvoice",
  },
};

const navItems = [
  { href: "/", label: "Product" },
  { href: "/invoices", label: "Invoices" },
  { href: "/vendors", label: "Vendors" },
  { href: "/registry", label: "Registry" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/admin", label: "Admin" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="sticky top-0 z-40 border-b border-sky-100/70 bg-white/76 backdrop-blur-xl">
            <nav className="shell flex min-h-16 items-center justify-between gap-4 py-3">
              <Link href="/" className="flex items-center gap-3">
                <span className="relative size-10 overflow-hidden rounded-md border border-sky-100 bg-white shadow-[0_8px_24px_rgba(14,116,144,0.10)]">
                  <Image
                    src="/brand/arcinvoice-mark.png"
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                    priority
                  />
                </span>
                <span className="hidden sm:block">
                  <span className="block text-base font-semibold text-slate-950">
                    ArcInvoice
                  </span>
                </span>
              </Link>
              <div className="hidden items-center gap-1 rounded-md border border-sky-100/80 bg-white/62 p-1 text-sm text-slate-600 shadow-sm md:flex">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md px-3 py-1.5 transition hover:bg-sky-50 hover:text-sky-700"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="flex items-center justify-end gap-2">
                <div className="hidden items-center gap-1 lg:flex">
                  <SocialIconLink href={githubUrl} label="GitHub repository">
                    <Github size={17} aria-hidden />
                  </SocialIconLink>
                  <SocialIconLink href={xUrl} label="ArcInvoice on X">
                    <Twitter size={17} aria-hidden />
                  </SocialIconLink>
                </div>
                <DemoActions />
                <Link
                  href="/invoices/new"
                  className="rounded-md bg-[linear-gradient(135deg,#1d4ed8_0%,#0284c7_55%,#38bdf8_100%)] px-3.5 py-2 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(2,132,199,0.22)] transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  Create
                </Link>
              </div>
            </nav>
          </header>
          <main>{children}</main>
          <footer className="border-t border-sky-100 bg-white/72">
            <div className="shell flex flex-col gap-5 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold text-slate-900">ArcInvoice</p>
                <p className="mt-1 max-w-xl leading-6">
                  OpenAI-backed invoice review, Arc Testnet USDC settlement
                  checks, and receipt registry anchoring.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <FooterLink href={githubUrl} label="GitHub repo" />
                <FooterLink href={xUrl} label="X / Twitter" />
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}

function SocialIconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className="grid size-9 place-items-center rounded-md border border-sky-100 bg-white/82 text-slate-500 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
    >
      {children}
    </a>
  );
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-10 items-center gap-2 rounded-md border border-sky-100 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
    >
      {label}
      <ExternalLink size={14} aria-hidden />
    </a>
  );
}
