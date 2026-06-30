import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DemoActions } from "@/components/DemoActions";
import { Providers } from "./providers";
import "./globals.css";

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
        </Providers>
      </body>
    </html>
  );
}
