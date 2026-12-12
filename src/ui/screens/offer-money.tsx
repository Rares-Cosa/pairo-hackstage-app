"use client";
import { useState } from "react";
import { autoReleaseDate, type Offer, type OfferStatus } from "@contract/offers";
import { formatDate, formatLei } from "../format";
import { Icon } from "../icons";
import { OFFER_STATUS_LABEL } from "../labels";
import { Panel, StateBadge } from "../components/states";

const PATH: { status: OfferStatus; label: string }[] = [
  { status: "sent", label: "Trimisă" },
  { status: "accepted", label: "Acceptată" },
  { status: "paid_held", label: "Plătită, bani blocați" },
  { status: "delivered", label: "Livrată" },
  { status: "released", label: "Bani eliberați" },
];

const OFF_PATH: Partial<Record<OfferStatus, "danger" | "warning">> = {
  declined: "danger",
  withdrawn: "danger",
  disputed: "danger",
  revision_requested: "warning",
};

/** The simulated payment steps; the current one is marked with weight and an icon, not colour alone. */
export function OfferSteps({ offer }: { offer: Offer }) {
  const reached = new Set(offer.history.map((h) => h.status));
  const currentIndex = PATH.findIndex((step) => step.status === offer.status);
  const tone = OFF_PATH[offer.status];
  return (
    <div className="flex flex-col gap-4">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-5">
        {PATH.map((step, index) => {
          const done = reached.has(step.status) && index !== currentIndex;
          const current = index === currentIndex;
          return (
            <li key={step.status} aria-current={current ? "step" : undefined} className={`flex items-center gap-2 rounded-md border p-3 text-base ${current ? "border-primary bg-primary/15 font-semibold" : "border-border"} ${done || current ? "text-foreground" : "text-muted-foreground"}`}>
              <span className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs ${done ? "bg-success-soft text-success-text" : current ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                {done ? <Icon name="check" /> : index + 1}
              </span>
              {step.label}
            </li>
          );
        })}
      </ol>
      {tone && <StateBadge tone={tone}>{OFFER_STATUS_LABEL[offer.status]}</StateBadge>}
    </div>
  );
}

export function OfferMoney({ offer }: { offer: Offer }) {
  const releaseOn = offer.status === "delivered" ? autoReleaseDate(offer) : null;
  return (
    <Panel className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Plata, simulată</h2>
      <dl className="flex flex-col gap-2 text-base">
        <Row label="Prețul creatorului (primește integral)" value={formatLei(offer.amount)} />
        <Row label="Comisionul Collably, plătit de firmă" value={formatLei(offer.commission)} />
        <Row label="Total plătit de firmă" value={formatLei(offer.businessTotal)} strong />
      </dl>
      {(offer.status === "paid_held" || offer.status === "delivered" || offer.status === "revision_requested") && (
        <p className="flex items-center gap-2 rounded-md bg-info-soft p-4 text-base text-info-text">
          <Icon name="lock" /> Banii sunt blocați la Collably până confirmați livrarea.
        </p>
      )}
      {releaseOn && <p className="text-base text-muted-foreground">Se eliberează automat pe {formatDate(releaseOn)}, dacă nu aveți obiecții.</p>}
      <p className="text-sm text-muted-foreground">Fără bani reali și fără date de card: plata e simulată în demo.</p>
    </Panel>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? "border-t border-border pt-2 font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted-foreground"}>{label}</dt>
      <dd className="font-mono tabular-nums">{value}</dd>
    </div>
  );
}

/** The collaboration's own code and link: the business sees the sales and clicks they bring. */
export function OfferTracking({ offer }: { offer: Offer }) {
  const [copied, setCopied] = useState<string | null>(null);
  if (!offer.discountCode && !offer.trackingSlug) return null;
  const link = offer.trackingSlug ? `/api/track/${offer.trackingSlug}` : null;
  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text).then(() => setCopied(text));
  };
  return (
    <Panel className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Codul și linkul colaborării</h2>
      {offer.discountCode && <Copyable label="Cod de reducere" value={offer.discountCode} copied={copied === offer.discountCode} onCopy={copy} />}
      {link && <Copyable label="Link unic" value={link} copied={copied === link} onCopy={copy} />}
    </Panel>
  );
}

function Copyable({ label, value, copied, onCopy }: { label: string; value: string; copied: boolean; onCopy: (text: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 rounded-md bg-muted px-3 py-2 font-mono text-base break-all">{value}</code>
        <button type="button" onClick={() => onCopy(value)} className="h-11 rounded-full border border-border px-4 text-base hover:bg-muted">
          {copied ? "Copiat" : "Copiați"}
        </button>
      </div>
    </div>
  );
}
