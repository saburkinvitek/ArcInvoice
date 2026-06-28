import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

const variants: Record<Variant, string> = {
  primary:
    "border-transparent bg-[linear-gradient(135deg,#1d4ed8_0%,#0284c7_58%,#38bdf8_100%)] text-white shadow-[0_14px_32px_rgba(2,132,199,0.22)] hover:brightness-105",
  secondary:
    "border-sky-200 bg-white text-slate-700 shadow-sm hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700",
  ghost: "border-transparent bg-transparent text-slate-600 hover:bg-sky-50 hover:text-sky-700",
  danger: "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

type LinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
};

export function linkButtonClassName(variant: Variant = "primary", className?: string) {
  return cn(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition",
    variants[variant],
    className,
  );
}

export function LinkButton({ className, variant = "primary", ...props }: LinkButtonProps) {
  return <a className={linkButtonClassName(variant, className)} {...props} />;
}
