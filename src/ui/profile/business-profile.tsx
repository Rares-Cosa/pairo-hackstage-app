"use client";
/** /profil/afacere/[id]: what the business sells, who its customer is, how it measures and pays, its open briefs and results. */
import Link from "next/link";
import type { Me } from "@contract/api";
import { AUTO_RELEASE_DAYS } from "@contract/offers";
import { ButtonLink } from "../components/button";
import { EmptyState, Panel } from "../components/states";
import { formatLei, formatNumber, formatPercent } from "../format";
import { Icon } from "../icons";
import {
  DELIVERABLE_LABEL,
  GOAL_LABEL,
  NICHE_LABEL,
  PLATFORM_LABEL,
  REACH_LABEL,
} from "../labels";
import {
  AGE_LABELS,
  METRIC_LABELS,
  OFFERING_LABELS,
} from "../onboarding/labels";
import { Portrait } from "../swipe/portrait";
import { Chip, CollabTable, Facts, KpiGrid, Section } from "./profile-parts";
import {
  businessProfile,
  profileHref,
  resultKpis,
  type BusinessProfileView,
} from "./profile-data";
import { CREATORS } from "../../../demo/seed";

const creatorNameOf = (id: string) =>
  CREATORS.find((c) => c.id === id)?.displayName ?? id;

function Header({ view, own }: { view: BusinessProfileView; own: boolean }) {
  const b = view.business;
  return (
    <Panel className="flex flex-col gap-6 md:flex-row">
      <Portrait
        id={b.id}
        name={b.name}
        className="size-32 shrink-0 rounded-full"
        textClass="text-2xl"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{b.name}</h1>
          <p className="flex items-start gap-1 text-base text-muted-foreground">
            <Icon name="map-pin" className="mt-1 shrink-0" />
            <span>
              {b.location.city} · {NICHE_LABEL[b.industry]} ·{" "}
              {REACH_LABEL[b.reach]}
            </span>
          </p>
        </div>
        {b.bio && <p className="text-base">{b.bio}</p>}
        <ul className="flex flex-col gap-1 text-sm">
          {b.website && (
            <li>
              <span className="font-medium">Site</span>{" "}
              <span className="font-mono text-muted-foreground">
                {b.website.replace(/^https:\/\//, "")}
              </span>
            </li>
          )}
          {b.socials.map((s) => (
            <li key={s.platform}>
              <span className="font-medium">{PLATFORM_LABEL[s.platform]}</span>{" "}
              <span className="font-mono text-muted-foreground">
                @{s.handle}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {b.goals.map((g) => (
            <Chip key={g}>{GOAL_LABEL[g]}</Chip>
          ))}
        </div>
        {own && (
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/brief">Brief nou</ButtonLink>
            <ButtonLink href="/afacere" variant="secondary">
              Analiza afacerii
            </ButtonLink>
          </div>
        )}
      </div>
    </Panel>
  );
}

export function BusinessProfileScreen({ id, me }: { id: string; me: Me }) {
  const view = businessProfile(id);
  if (!view)
    return (
      <EmptyState
        title="Profil negăsit"
        action={
          <Link href="/afaceri" className="text-primary">
            Toate firmele
          </Link>
        }
      />
    );
  const { business: b, plan, results } = view;
  const isSeller = me.role !== "business";
  return (
    <div className="flex flex-col gap-6">
      <Header
        view={view}
        own={me.role === "business" && (me.profileId ?? "bz-01") === id}
      />
      <Section title="Ce caută">
        <Facts
          items={[
            [
              "Ce vinde",
              b.offerings.length
                ? b.offerings.map((o) => OFFERING_LABELS[o]).join(", ")
                : "–",
            ],
            [
              "Clientul tipic",
              b.customer
                ? `${AGE_LABELS[b.customer.ageRange]} ani · ${formatPercent(b.customer.womenShare)} femei`
                : "–",
            ],
            [
              "Măsoară rezultatul prin",
              b.successMetric ? METRIC_LABELS[b.successMetric] : "–",
            ],
            [
              "Buget pe lună",
              `${formatNumber(b.budget.min)}–${formatLei(b.budget.max)}`,
            ],
            [
              "Coș mediu (declarat)",
              view.basketLei ? formatLei(view.basketLei) : "–",
            ],
          ]}
        />
      </Section>
      <Section title="Cum plătește">
        <Facts
          items={[
            [
              "Plan",
              `${plan.name} · ${plan.priceLei ? `${formatLei(plan.priceLei)} pe lună` : "gratuit"}`,
            ],
            [
              "Comision Collably",
              `${formatPercent(plan.commissionRate)}, plătit de firmă peste prețul creatorului`,
            ],
            ["Creatorul primește", "tot prețul lui, fără nicio reținere"],
            [
              "Când ajung banii la creator",
              `după aprobarea livrării sau automat după ${AUTO_RELEASE_DAYS} zile`,
            ],
          ]}
        />
      </Section>
      <Section
        title="Briefuri deschise"
        note={view.briefs.length ? undefined : "Niciun brief deschis acum."}
      >
        <ul className="flex flex-col">
          {view.briefs.map((brief) => (
            <li
              key={brief.id}
              className="flex flex-col gap-2 border-b border-border py-3 last:border-0 md:flex-row md:items-center md:justify-between"
            >
              <span className="flex flex-col gap-1">
                <span className="text-base">{brief.idea}</span>
                <span className="text-sm text-muted-foreground">
                  {brief.deliverables
                    .map((d) => DELIVERABLE_LABEL[d])
                    .join(", ")}{" "}
                  · buget {formatNumber(brief.budget.min)}–
                  {formatLei(brief.budget.max)}
                </span>
              </span>
              {isSeller && (
                <ButtonLink href="/afaceri" variant="secondary">
                  Aplicați
                </ButtonLink>
              )}
            </li>
          ))}
        </ul>
      </Section>
      <Section
        title="Rezultate cu creatorii"
        note={
          results.collabs
            ? `${results.collabs} colaborări încheiate, la 30 de zile. Calculat din banii dați creatorilor, fără comision.`
            : "Încă nicio colaborare încheiată."
        }
      >
        {results.collabs > 0 && <KpiGrid kpis={resultKpis(results)} />}
        {view.collabs.length > 0 && (
          <CollabTable
            collabs={view.collabs}
            party={(c) => ({
              name: creatorNameOf(c.creatorId),
              href: profileHref("creator", c.creatorId),
            })}
          />
        )}
      </Section>
    </div>
  );
}
