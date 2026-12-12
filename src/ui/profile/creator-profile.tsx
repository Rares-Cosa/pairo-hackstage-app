"use client";
/** /profil/creator/[id]: who the creator is, what they cost (with the commission, in full), what they brought, how they work. */
import Link from "next/link";
import type { Me } from "@contract/api";
import { AUTO_RELEASE_DAYS, INCLUDED_REVISIONS } from "@contract/offers";
import { Button } from "../components/button";
import { EmptyState, Panel, StateBadge } from "../components/states";
import { formatNumber, formatPercent } from "../format";
import { Icon } from "../icons";
import { NICHE_LABEL, PLATFORM_LABEL } from "../labels";
import { AGE_LABELS, TERM_LABELS } from "../onboarding/labels";
import { openChat } from "../swipe/chat";
import { Portrait } from "../swipe/portrait";
import { chatKey, swipe, useSwipe } from "../swipe/store";
import {
  Chip,
  CollabTable,
  Facts,
  KpiGrid,
  PriceTable,
  Section,
} from "./profile-parts";
import {
  businessProfile,
  creatorProfile,
  formatDecimal,
  PLAN_TERMS,
  profileHref,
  type CreatorProfileView,
} from "./profile-data";
import { BUSINESSES } from "../../../demo/seed";

const businessIdByName = (name: string) =>
  BUSINESSES.find((b) => b.name === name)?.id;

function Header({ view, me }: { view: CreatorProfileView; me: Me }) {
  const { creator, rating } = view;
  const state = useSwipe();
  const businessId = me.role === "business" ? (me.profileId ?? "bz-01") : null;
  const interested = businessId
    ? state.interest[businessId]?.[creator.id] === "yes"
    : false;
  return (
    <Panel className="flex flex-col gap-6 md:flex-row">
      <Portrait
        id={creator.id}
        name={creator.displayName}
        className="size-32 shrink-0 rounded-full"
        textClass="text-2xl"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{creator.displayName}</h1>
          <p className="flex items-start gap-1 text-base text-muted-foreground">
            <Icon name="map-pin" className="mt-1 shrink-0" />
            <span>
              {creator.location.city} ·{" "}
              {creator.niches.map((n) => NICHE_LABEL[n]).join(", ")}
            </span>
          </p>
        </div>
        <p className="text-base">{creator.bio}</p>
        <ul className="flex flex-col gap-1 text-sm">
          {creator.platforms.map((p) => (
            <li key={p.platform}>
              <span className="font-medium">{PLATFORM_LABEL[p.platform]}</span>{" "}
              <span className="font-mono text-muted-foreground">
                @{p.handle}
              </span>{" "}
              · {formatNumber(p.followers)} urmăritori · engagement{" "}
              {formatPercent(p.engagementRate)}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <Chip>
            {rating.average == null
              ? "Fără recenzii încă"
              : `Nota ${formatDecimal(rating.average)} din 5 · ${rating.count} recenzii`}
          </Chip>
          <Chip>
            {view.tier === "nano"
              ? "Nano: sub 10.000 urmăritori"
              : "Micro: 10.000–100.000 urmăritori"}
          </Chip>
        </div>
        {businessId && (
          <div className="flex flex-wrap gap-2">
            {interested ? (
              <StateBadge tone="success" icon="circle-check">
                Interesat
              </StateBadge>
            ) : (
              <Button
                onClick={() => swipe.interest(businessId, creator.id, "yes")}
              >
                Interesat
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => openChat(chatKey(businessId, creator.id))}
            >
              Mesaj
            </Button>
          </div>
        )}
      </div>
    </Panel>
  );
}

export function CreatorProfileScreen({ id, me }: { id: string; me: Me }) {
  const viewerPlan =
    me.role === "business"
      ? (businessProfile(me.profileId ?? "bz-01")?.business.plan ?? "free")
      : "free";
  const view = creatorProfile(id, viewerPlan);
  if (!view)
    return (
      <EmptyState
        title="Profil negăsit"
        action={
          <Link href="/creatori" className="text-primary">
            Toți creatorii
          </Link>
        }
      />
    );
  const plan = PLAN_TERMS(viewerPlan);
  const { creator, results } = view;
  return (
    <div className="flex flex-col gap-6">
      <Header view={view} me={me} />
      <Section
        title="Prețuri"
        note={`Creatorul primește tot prețul lui. Comisionul Collably (${formatPercent(plan.commissionRate)} pe planul ${plan.name}${viewerPlan === "free" ? `, ${formatPercent(PLAN_TERMS("pro").commissionRate)} pe Pro` : ""}) îl plătește firma, peste preț. Banii stau la Collably până la livrare și ajung la creator după aprobare sau automat după ${AUTO_RELEASE_DAYS} zile. ${INCLUDED_REVISIONS} revizie inclusă.`}
      >
        <PriceTable
          rows={view.prices}
          ratePct={formatPercent(plan.commissionRate)}
        />
        <p className="text-sm text-muted-foreground">
          Prețul pieței: grila pentru creatori nano și micro din România
          (docs/MARKET.md).
        </p>
      </Section>
      <Section
        title="Rezultate"
        note={
          results.collabs > 0
            ? `Din ${results.collabs} colaborări încheiate, la 30 de zile. Calculat din banii dați creatorului, fără comision.`
            : "Încă nicio colaborare încheiată: engagementul e cel declarat pe profil."
        }
      >
        <KpiGrid kpis={view.kpis} />
      </Section>
      {view.collabs.length > 0 && (
        <Section
          title="Colaborări încheiate"
          note="Bani aduși = vânzări cu codul × coșul mediu declarat de firmă."
        >
          <CollabTable
            collabs={view.collabs}
            party={(c) => {
              const bid = businessIdByName(c.businessName);
              return {
                name: c.businessName,
                href: bid ? profileHref("business", bid) : undefined,
              };
            }}
          />
        </Section>
      )}
      <Section title="Publicul și felul de lucru">
        <Facts
          items={[
            [
              "Vârsta publicului",
              AGE_LABELS[creator.audience?.ageRange ?? "18-24"],
            ],
            [
              "Femei în public",
              creator.audience
                ? formatPercent(creator.audience.womenShare)
                : "–",
            ],
            [
              "Orașele publicului",
              creator.audience?.topCities.join(", ") ?? "–",
            ],
            [
              "Cum lucrează",
              creator.collabTerms.length
                ? creator.collabTerms.map((t) => TERM_LABELS[t]).join(" · ")
                : "–",
            ],
          ]}
        />
      </Section>
    </div>
  );
}
