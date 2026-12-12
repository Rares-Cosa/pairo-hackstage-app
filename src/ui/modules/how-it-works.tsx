/** "Cum funcționează": what each side can do and where, the prices and commissions, and what every KPI means. */
import Link from "next/link";
import { PLANS } from "@contract/domain";
import { AUTO_RELEASE_DAYS, INCLUDED_REVISIONS } from "@contract/offers";
import { Panel } from "../components/states";
import { formatLei, formatPercent } from "../format";
import { Icon } from "../icons";
import { KPI_DICTIONARY, KPI_IDS } from "../profile/kpi-dictionary";

const ROLE_STEPS: { title: string; steps: [string, string][] }[] = [
  {
    title: "Pentru firme",
    steps: [
      ["Vedeți toți creatorii, cu prețuri și rezultate", "/creatori"],
      ["Scrieți un brief și primiți potriviri", "/brief"],
      ["Acceptați sau refuzați cererile creatorilor", "/cereri"],
      ["Plătiți sigur: banii stau la Collably până la livrare", "/oferte"],
      ["Vedeți ce a adus fiecare leu", "/centru"],
    ],
  },
  {
    title: "Pentru creatori",
    steps: [
      ["Vedeți firmele potrivite și aplicați", "/afaceri"],
      ["Primiți oferte, livrați, încasați", "/oferte"],
      ["Vedeți câștigurile și rezultatele", "/centru"],
      ["Profil public cu prețurile și rezultatele voastre", "/profil"],
    ],
  },
];

export function RoleSteps() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {ROLE_STEPS.map((role) => (
        <Panel key={role.title} className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{role.title}</h2>
          <ol className="flex flex-col">
            {role.steps.map(([text, href], i) => (
              <li key={text} className="border-b border-border last:border-0">
                <Link
                  href={href}
                  className="flex min-h-11 items-center gap-3 py-2 hover:text-primary"
                >
                  <span className="font-mono text-sm text-muted-foreground tabular-nums">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-base">{text}</span>
                  <Icon name="arrow-right" className="text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ol>
        </Panel>
      ))}
    </div>
  );
}

export function PricesAndCommissions() {
  const plans = [
    { name: "Free", ...PLANS.free },
    { name: "Pro", ...PLANS.pro },
  ];
  return (
    <Panel className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Prețuri și comisioane</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <div
            key={p.name}
            className="flex flex-col gap-2 rounded-md border border-border p-4"
          >
            <span className="text-base font-semibold">Plan {p.name}</span>
            <span className="font-mono text-2xl font-semibold tabular-nums">
              {p.priceLei ? `${formatLei(p.priceLei)} / lună` : "0 lei"}
            </span>
            <span className="text-base">
              Comision {formatPercent(p.commissionRate)} pe fiecare colaborare
            </span>
            <span className="text-sm text-muted-foreground">
              {p.briefsPerMonth
                ? `${p.briefsPerMonth} briefuri pe lună`
                : "Briefuri nelimitate"}
            </span>
          </div>
        ))}
      </div>
      <ul className="flex flex-col gap-2 text-base">
        <li>
          Creatorul primește tot prețul lui. Comisionul îl plătește firma, peste
          preț, și se vede înainte de plată.
        </li>
        <li>Creatorii nu plătesc nici abonament, nici comision.</li>
        <li>
          Banii stau la Collably până la livrare. Ajung la creator când firma
          aprobă sau automat după {AUTO_RELEASE_DAYS} zile.
        </li>
        <li>{INCLUDED_REVISIONS} revizie inclusă în preț.</li>
      </ul>
      <p className="text-sm text-muted-foreground">
        În demo plata e simulată: nu se mișcă bani reali.
      </p>
    </Panel>
  );
}

export function KpiGlossary() {
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">Ce înseamnă fiecare cifră</h2>
        <p className="text-sm text-muted-foreground">
          Toate se calculează din banii dați creatorului, fără comision. Ordinea
          contează: întâi vânzările, la urmă vizualizările.
        </p>
      </div>
      <dl className="flex flex-col">
        {KPI_IDS.map((id) => {
          const k = KPI_DICTIONARY[id];
          return (
            <div
              key={id}
              className="flex flex-col gap-1 border-b border-border py-3 last:border-0"
            >
              <dt className="text-base font-semibold">
                {k.label}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  ·{" "}
                  {k.better === "more"
                    ? "mai mare e mai bine"
                    : "mai mic e mai bine"}
                </span>
              </dt>
              <dd className="text-base">{k.meaning}</dd>
              <dd className="font-mono text-sm text-muted-foreground">
                {k.formula}
              </dd>
              {k.reference && (
                <dd className="text-sm text-muted-foreground">
                  Referință: {k.reference}
                </dd>
              )}
            </div>
          );
        })}
      </dl>
    </Panel>
  );
}
