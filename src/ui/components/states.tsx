import type { ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { Button } from "./button";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONE_CLASS: Record<Tone, string> = {
  success: "bg-success-soft text-success-text",
  warning: "bg-warning-soft text-warning-text",
  danger: "bg-destructive-soft text-destructive-text",
  info: "bg-info-soft text-info-text",
  neutral: "bg-muted text-muted-foreground",
};

const TONE_ICON: Record<Tone, IconName> = {
  success: "circle-check",
  warning: "triangle-alert",
  danger: "circle-alert",
  info: "info",
  neutral: "info",
};

/** A state is never color alone: icon + text. */
export function StateBadge({ tone, children, icon }: { tone: Tone; children: ReactNode; icon?: IconName }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${TONE_CLASS[tone]}`}>
      <Icon name={icon ?? TONE_ICON[tone]} />
      {children}
    </span>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center gap-2 py-6 text-base text-muted-foreground">
      <Icon name="loader" size={20} className="animate-spin" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 rounded-md bg-destructive-soft p-4 text-destructive-text">
      <Icon name="circle-alert" size={20} />
      <p className="flex-1 text-base">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Reîncercați
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg border border-border bg-card p-6">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children && <div className="text-base text-muted-foreground">{children}</div>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-lg border border-border bg-card p-6 ${className}`}>{children}</section>;
}

const AVATAR_TONES = ["bg-chart-1/15", "bg-chart-2/15", "bg-chart-3/15", "bg-chart-4/15", "bg-chart-5/15"];

/** Coloured initials instead of photos; the colour is stable per name. */
export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  const parts = name.trim().split(/\s+/);
  const letters = ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
  const box = size === "lg" ? "size-16 text-xl" : "size-12 text-base";
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-foreground ${box} ${AVATAR_TONES[sum % AVATAR_TONES.length]}`}>
      {letters}
    </span>
  );
}
