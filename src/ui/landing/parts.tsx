import Link from "next/link";
import type { ReactNode } from "react";

export const PRODUCT_NAME = "Collably";

/** Tudor's mark: violet and coral circles, the overlap in cream. */
export function LogoMark({ className = "h-6 w-9" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 80" aria-hidden="true">
      <circle cx="40" cy="40" r="40" fill="var(--chart-1)" />
      <circle cx="80" cy="40" r="40" fill="var(--highlight)" />
      <path d="M60 5.36 A40 40 0 0 1 60 74.64 A40 40 0 0 1 60 5.36 Z" fill="var(--foreground)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-xl font-bold tracking-tight">
      <LogoMark />
      {PRODUCT_NAME}
    </span>
  );
}

export function Eyebrow({ children, tone = "primary" }: { children: ReactNode; tone?: "primary" | "highlight" | "muted" }) {
  const color = tone === "primary" ? "text-primary-text" : tone === "highlight" ? "text-highlight" : "text-muted-foreground";
  return <p className={`landing-eyebrow ${color}`}>{children}</p>;
}

type CtaTone = "primary" | "highlight" | "outline" | "light" | "dark";
const CTA_TONE: Record<CtaTone, string> = {
  primary: "bg-primary text-primary-foreground",
  highlight: "bg-highlight text-background",
  outline: "border border-input text-foreground hover:border-foreground",
  light: "bg-foreground text-background",
  dark: "bg-background text-foreground",
};

/** Pill link with the press spring. `role` sends the visitor to the passwordless login with that role picked. */
export function CtaLink({ role, tone, children, className = "" }: { role: "creator" | "business"; tone: CtaTone; children: ReactNode; className?: string }) {
  return (
    <Link href={`/intra?rol=${role}`} className={`landing-press inline-flex h-12 items-center justify-center rounded-full px-8 text-base font-bold ${CTA_TONE[tone]} ${className}`}>
      {children}
    </Link>
  );
}

export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl scroll-mt-24 px-6 ${className}`}>
      {children}
    </section>
  );
}

export function Heading({ eyebrow, children, tone }: { eyebrow: string; children: ReactNode; tone?: "primary" | "highlight" }) {
  return (
    <div className="landing-reveal">
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2 className="landing-display mt-3 max-w-4xl">{children}</h2>
    </div>
  );
}
