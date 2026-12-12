"use client";
/** "Cum funcționează" (/ce-face): steps per role, prices and commissions, the KPI dictionary, then every feature (M12). */
import { Panel, StateBadge } from "../components/states";
import { FEATURES } from "./features";
import { KpiGlossary, PricesAndCommissions, RoleSteps } from "./how-it-works";
import { STATUS_LABEL } from "./parts";

const TONE = { live: "success", demo: "info", soon: "neutral" } as const;

export function FeaturesPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Cum funcționează</h1>
        <p className="text-base text-muted-foreground">Ce puteți face, cât costă și cum calculăm fiecare cifră. În demo, datele sunt fictive.</p>
      </div>
      <RoleSteps />
      <PricesAndCommissions />
      <KpiGlossary />
      <h2 className="text-xl font-semibold">Toate funcțiile</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {FEATURES.map((f) => (
          <Panel key={f.id} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">{f.name}</h3>
              <span className="flex gap-2">
                {f.plan === "pro" && <StateBadge tone="neutral" icon="lock">Pro</StateBadge>}
                <StateBadge tone={TONE[f.status]}>{STATUS_LABEL[f.status]}</StateBadge>
              </span>
            </div>
            <p className="text-base">{f.what}</p>
            <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Cum: </span>{f.how}</p>
            <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Ce câștigați: </span>{f.saves}</p>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function VoicePage() {
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <StateBadge tone="neutral" icon="lock">Pro · în curând</StateBadge>
      <h1 className="text-2xl font-semibold">Voce</h1>
      <p className="text-base">Întrebați asistentul cu vocea, din mers: „cât am cheltuit luna asta?” sau „care colaborare a adus cele mai multe vânzări?”.</p>
      <p className="text-base text-muted-foreground">Va fi disponibil în planul Pro. Până atunci, asistentul din centrul de comandă răspunde în scris.</p>
    </div>
  );
}
