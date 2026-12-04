import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "whatsapp";

const variants: Record<Variant, string> = {
  primary:
    "border-ink bg-ink text-canvas hover:border-ink-hover hover:bg-ink-hover",
  secondary:
    "border-control bg-surface text-ink hover:border-ink hover:bg-surface-muted",
  whatsapp:
    "border-whatsapp bg-whatsapp text-canvas hover:border-whatsapp-hover hover:bg-whatsapp-hover",
};

type ButtonLinkProps = ComponentPropsWithoutRef<typeof Link> & {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink",
        size === "sm" && "min-h-9 px-3.5 py-1.5",
        size === "md" && "min-h-11 px-5 py-2.5",
        size === "lg" && "min-h-12 px-6 py-3",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
