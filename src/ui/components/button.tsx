import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "../icons";

type Variant = "primary" | "secondary" | "ghost";

const BASE =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-base font-medium whitespace-nowrap transition-transform duration-150 ease-out active:scale-98 disabled:cursor-not-allowed disabled:opacity-60";
const VARIANT: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:opacity-90",
  secondary: "border border-border bg-card text-foreground hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
};

export function buttonClass(variant: Variant = "primary", extra = ""): string {
  return `${BASE} ${VARIANT[variant]} ${extra}`;
}

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  busy = false,
  busyLabel,
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  type?: "button" | "submit";
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled || busy} aria-busy={busy} className={buttonClass(variant, className)}>
      {busy && <Icon name="loader" className="animate-spin" />}
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
}

export function ButtonLink({ href, children, variant = "primary", className = "" }: { href: string; children: ReactNode; variant?: Variant; className?: string }) {
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}
