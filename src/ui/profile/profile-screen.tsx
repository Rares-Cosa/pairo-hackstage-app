"use client";
/** Public profile of a creator (/creatori/[id]) and of a business (/afaceri/[id]): identity on the left, proof on the right. */
import type { ReactNode } from "react";
import type { Me } from "@contract/api";
import { EmptyState } from "../components/states";
import { ButtonLink } from "../components/button";
import { formatLei, formatPercent } from "../format";
import { AGE_LABELS, DELIVERABLE_LABELS, GOAL_LABELS, METRIC_LABELS, NICHE_LABELS, OFFERING_LABELS, REACH_LABELS, TERM_LABELS } from "../onboarding/labels";
import { businessById } from "../swipe/logic";
import { Chip, FOOTNOTE, ResultsGrid, formatRoas } from "../swipe/parts";
import { chatKey } from "../swipe/store";
import { CollabList, Fact, ProfileSection, ReviewBars, TrustPanel } from "./profile-parts";
import { ProfileIdentity } from "./profile-identity";
import { businessProfileView, creatorProfileView, type CreatorProfileView } from "./profile-data";

const DEMO_BUSINESS = "bz-01";
const SELLERS: Me["role"][] = ["creator", "artist", "videographer"];

const Layout = ({ aside, children }: { aside: ReactNode; children: ReactNode }) => (
  <div className="grid items-start gap-6 pb-24 lg:grid-cols-[360px_minmax(0,1fr)]">
    {aside}
    <div className="flex min-w-0 flex-col gap-6">{children}</div>
  </div>
);

const NotFound = ({ what, href }: { what: string; href: string }) => (
  <EmptyState title={`Nu am găsit ${what}.`} action={<ButtonLink href={href}>Înapoi la listă</ButtonLink>}>Linkul poate fi vechi.</EmptyState>
);

function bestValueLine(v: CreatorProfileView["bestValue"]): string | null {
  if (v.rank === null) return null;
  const place = `Locul ${v.rank} din ${v.of} creatori cu rezultate, după banii aduși la 1 leu.`;
  return v.onFrontier ? `${place} Niciun alt creator nu aduce mai mult la 1 leu pentru un preț mai mic.` : place;
}

export function CreatorProfileScreen({ me, creatorId }: { me: Me; creatorId: string }) {
  const p = creatorProfileView(creatorId);
  if (!p) return <NotFound what="creatorul" href="/creatori" />;
  const viewerBusiness = me.role === "business" ? (me.profileId && businessById(me.profileId) ? me.profileId : DEMO_BUSINESS) : null;
  const best = bestValueLine(p.bestValue);
  return (
    <Layout
      aside={
        <ProfileIdentity
          id={p.id} name={p.name} subtitle={`${p.city} · ${p.niches.map((n) => NICHE_LABELS[n]).join(", ")}`} bio={p.bio}
          trust={p.trust.level} bestValue={p.bestValue.onFrontier} reviews={p.reviews} accounts={p.accounts} website={p.website}
          chatKey={viewerBusiness ? chatKey(viewerBusiness, p.id) : null} backHref={me.role === "business" ? "/creatori" : "/centru"}
          backLabel={me.role === "business" ? "Toți creatorii" : "Înapoi la Centru"}
        />
      }
    >
      <ProfileSection title="Rezultate pentru firme" aside={p.collabs.length > 0 && <span className="text-sm text-muted-foreground">din colaborările încheiate</span>}>
        <ResultsGrid results={p.results} />
        {best && <p className="text-base">{best}</p>}
        {p.collabs.length > 0 && <p className="text-sm text-muted-foreground">{FOOTNOTE}</p>}
      </ProfileSection>
      <ProfileSection title="Colaborări și recenzii" aside={<span className="font-mono text-sm tabular-nums text-muted-foreground">{p.collabs.length}</span>}>
        <ReviewBars reviews={p.reviews} />
        <CollabList collabs={p.collabs} empty="Încă nicio colaborare încheiată prin Collably. Primele rezultate apar aici, cu recenzia firmei." />
      </ProfileSection>
      <TrustPanel trust={p.trust} />
      <ProfileSection title="Prețuri și mod de lucru">
        <ul className="flex flex-col">
          {p.prices.map((d) => (
            <li key={d.deliverable} className="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-0">
              <span className="text-base">{DELIVERABLE_LABELS[d.deliverable]}</span>
              <span className="font-mono text-base tabular-nums">de la {formatLei(d.priceFrom)}</span>
            </li>
          ))}
        </ul>
        {p.terms.length > 0 && <div className="flex flex-wrap gap-2">{p.terms.map((t) => <Chip key={t}>{TERM_LABELS[t]}</Chip>)}</div>}
      </ProfileSection>
      {p.audience && (
        <ProfileSection title="Publicul" aside={<span className="text-sm text-muted-foreground">declarat</span>}>
          <dl className="grid gap-4 sm:grid-cols-3">
            <Fact label="Vârstă">{AGE_LABELS[p.audience.ageRange]} ani</Fact>
            <Fact label="Femei">{formatPercent(p.audience.womenShare)}</Fact>
            <Fact label="Orașe">{p.audience.topCities.join(", ") || p.city}</Fact>
          </dl>
        </ProfileSection>
      )}
    </Layout>
  );
}

export function BusinessProfileScreen({ me, businessId }: { me: Me; businessId: string }) {
  const p = businessProfileView(businessId);
  if (!p) return <NotFound what="firma" href="/afaceri" />;
  const seller = SELLERS.includes(me.role) && me.profileId ? me.profileId : null;
  const industry = p.industryText || NICHE_LABELS[p.industry];
  return (
    <Layout
      aside={
        <ProfileIdentity
          id={p.id} name={p.name} subtitle={`${p.city} · ${industry}`} bio={p.bio} trust={p.trust.level} reviews={p.reviews}
          accounts={p.socials} website={p.website} chatKey={seller ? chatKey(p.id, seller) : null}
          backHref={seller ? "/afaceri" : "/centru"} backLabel={seller ? "Toate firmele" : "Înapoi la Centru"}
        >
          {p.offerings.length > 0 && <div className="flex flex-wrap gap-2">{p.offerings.map((o) => <Chip key={o} outline>{OFFERING_LABELS[o]}</Chip>)}</div>}
        </ProfileIdentity>
      }
    >
      <ProfileSection title="Ce caută">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Fact label="Obiective">{p.goals.map((g) => GOAL_LABELS[g]).join(" · ")}</Fact>
          {p.successMetric && <Fact label="Cum măsoară rezultatul">{METRIC_LABELS[p.successMetric]}</Fact>}
          <Fact label="Buget pe colaborare">{formatLei(p.budget.min)} – {formatLei(p.budget.max)}</Fact>
          <Fact label="Unde vinde">{REACH_LABELS[p.reach].title}</Fact>
          {p.customer && <Fact label="Clientul tipic">{AGE_LABELS[p.customer.ageRange]} ani · {formatPercent(p.customer.womenShare)} femei</Fact>}
        </dl>
      </ProfileSection>
      <ProfileSection title="Rezultate cu creatorii" aside={<span className="text-sm text-muted-foreground">{p.creatorsWorkedWith ? `${p.creatorsWorkedWith} creatori` : ""}</span>}>
        <ResultsGrid results={p.results} />
        {p.bestCollab && p.bestCollab.roas !== null && (
          <p className="text-base">
            Cea mai bună colaborare: {p.bestCollab.partnerName}, {formatRoas(p.bestCollab.roas)} la banii dați ({formatLei(p.bestCollab.costLei)} → {formatLei(p.bestCollab.revenueLei)}).
          </p>
        )}
        {p.collabs.length > 0 && <p className="text-sm text-muted-foreground">{FOOTNOTE}</p>}
      </ProfileSection>
      <ProfileSection title="Colaborări și recenzii de la creatori" aside={<span className="font-mono text-sm tabular-nums text-muted-foreground">{p.collabs.length}</span>}>
        <ReviewBars reviews={p.reviews} />
        <CollabList collabs={p.collabs} empty="Încă nicio colaborare încheiată prin Collably." />
      </ProfileSection>
      <TrustPanel trust={p.trust} />
    </Layout>
  );
}

