"use client";
/**
 * Public profile of a creator (/creatori/[id]) and of a business (/afaceri/[id]), the simple version:
 * no charts, no formulas. A business reads "for X lei you usually get ~Y views and ~Z sales", from past results.
 */
import type { ReactNode } from "react";
import type { Me } from "@contract/api";
import type { Deliverable } from "@contract/domain";
import { Button, ButtonLink } from "../components/button";
import { EmptyState } from "../components/states";
import { formatLei, formatNumber } from "../format";
import { plan } from "../mock-store";
import { AGE_LABELS, DELIVERABLE_LABELS, GOAL_LABELS, METRIC_LABELS, NICHE_LABELS, OFFERING_LABELS, PLATFORM_LABELS, REACH_LABELS, TERM_LABELS } from "../onboarding/labels";
import { openChat } from "../swipe/chat";
import { businessById } from "../swipe/logic";
import { Chip } from "../swipe/parts";
import { chatKey, swipe } from "../swipe/store";
import { OwnerInsight } from "./profile-insight";
import { StyleSection } from "./profile-style";
import { Fact, LIFT, PlainStats, ProfileSection, ReviewQuotes, SafeList, type SafeLine } from "./profile-parts";
import { ProfileIdentity } from "./profile-identity";
import { businessProfileView, creatorProfileView, type CreatorProfileView, type ProfileOffer } from "./profile-data";

const DEMO_BUSINESS = "bz-01";
const SELLERS: Me["role"][] = ["creator", "artist", "videographer"];
const leiBack = (n: number) => `${n.toFixed(1).replace(".", ",")} lei`;
const firstName = (name: string) => name.split(" ")[0] ?? name;

/** What one deliverable is, in the words of a shop owner. */
const OFFER_TITLES: Partial<Record<Deliverable, string>> = {
  "reel-short-video": "Un reel sau clip scurt",
  post: "O postare",
  story: "Un story",
  ugc: "Clipuri pentru reclamele voastre (UGC)",
  "long-video": "Un video lung",
  "video-shoot": "O zi de filmare la voi",
  "product-placement": "Produsul vostru într-un clip",
};

const Layout = ({ aside, children }: { aside: ReactNode; children: ReactNode }) => (
  <div className="grid items-start gap-6 pb-24 lg:grid-cols-[360px_minmax(0,1fr)]">
    {aside}
    <div className="flex min-w-0 flex-col gap-6">{children}</div>
  </div>
);

const NotFound = ({ what, href }: { what: string; href: string }) => (
  <EmptyState title={`Nu am găsit ${what}.`} action={<ButtonLink href={href}>Înapoi la listă</ButtonLink>}>Linkul poate fi vechi.</EmptyState>
);

const Num = ({ children }: { children: ReactNode }) => <b className="font-mono font-semibold tabular-nums text-foreground">{children}</b>;

function pastLine(o: ProfileOffer, p: CreatorProfileView): ReactNode {
  if (o.past) {
    const how = o.past.collabs === 1 ? "Ultima dată" : `În medie, din ${o.past.collabs} colaborări`;
    return (
      <>
        {how}: în jur de <Num>{formatNumber(o.past.views)}</Num> de vizualizări și <Num>{formatNumber(o.past.sales)}</Num> {o.past.sales === 1 ? "vânzare" : "vânzări"} cu codul firmei
      </>
    );
  }
  if (p.averageViews !== null) return <>Încă nu a făcut asta prin Pairo. Media pe colaborare: <Num>{formatNumber(p.averageViews)}</Num> de vizualizări</>;
  return null;
}

/** "Vreau asta": the business writes to the creator with the exact offer, then the chat opens on that conversation. */
function OfferRow({ offer, p, first, chat }: { offer: ProfileOffer; p: CreatorProfileView; first: boolean; chat: string | null }) {
  const label = DELIVERABLE_LABELS[offer.deliverable];
  const want = () => {
    if (!chat) return;
    swipe.send(chat, "business", `Bună! Aș vrea „${label}” la ${formatLei(offer.priceLei)}. Când ați fi disponibil?`);
    openChat(chat);
  };
  return (
    <li className={`flex flex-col gap-4 rounded-md border border-transparent bg-card p-4 hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${LIFT}`}>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-lg font-semibold">{OFFER_TITLES[offer.deliverable] ?? label}</span>
        {p.collabs.length > 0 && <span className="text-base text-muted-foreground">{pastLine(offer, p)}</span>}
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
        <span className="flex flex-col sm:items-end">
          <span className="font-mono text-xl font-semibold tabular-nums">{formatLei(offer.totalLei)}</span>
          <span className="text-sm text-muted-foreground">{formatLei(offer.priceLei)} {firstName(p.name)} + {formatLei(offer.commissionLei)} Pairo</span>
        </span>
        {chat && (
          <Button onClick={want} variant={first ? "primary" : "secondary"}>
            Vreau asta
          </Button>
        )}
      </div>
    </li>
  );
}

function creatorSafeLines(p: CreatorProfileView): SafeLine[] {
  return [
    { text: `Plătiți prin Pairo: banii ajung la ${firstName(p.name)} doar după ce primiți clipul.` },
    ...(p.collabs.length ? [{ text: "Vânzările se numără cu un cod de reducere doar al vostru." }] : []),
    ...(p.terms.length ? [{ text: `Lucrează așa: ${p.terms.map((t) => TERM_LABELS[t].toLowerCase()).join(", ")}.` }] : []),
    ...(p.audience ? [{ text: `Publicul: ${AGE_LABELS[p.audience.ageRange]} ani, mai ales din ${p.audience.topCities[0] ?? p.city}.`, declared: true }] : []),
    { text: "Urmăritorii sunt scriși de creator, nu verificați de Pairo.", declared: true },
  ];
}

function collabsLabel(total: number, profitable: number): string {
  if (profitable !== total) return `colaborări încheiate, ${profitable} cu profit`;
  if (total === 1) return "colaborare încheiată, cu profit";
  return `colaborări încheiate, ${total === 2 ? "ambele" : "toate"} cu profit`;
}

export function CreatorProfileScreen({ me, creatorId }: { me: Me; creatorId: string }) {
  const p = creatorProfileView(creatorId, plan());
  if (!p) return <NotFound what="creatorul" href="/creatori" />;
  const viewerBusiness = me.role === "business" ? (me.profileId && businessById(me.profileId) ? me.profileId : DEMO_BUSINESS) : null;
  const chat = viewerBusiness ? chatKey(viewerBusiness, p.id) : null;
  const r = p.results;
  return (
    <Layout
      aside={
        <ProfileIdentity
          id={p.id} name={p.name} subtitle={`${p.city} · ${p.niches.map((n) => NICHE_LABELS[n]).join(", ")}`} bio={p.bio}
          trust={p.trust.level} bestValue={p.bestValue.onFrontier} reviews={p.reviews} accounts={p.accounts} website={p.website}
          chatKey={chat} backHref={me.role === "business" ? "/creatori" : "/centru"}
          backLabel={me.role === "business" ? "Toți creatorii" : "Înapoi acasă"}
        />
      }
    >
      <section className="flex flex-col gap-4 rounded-lg border border-primary/30 bg-primary/5 p-4 sm:p-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold">Ce primiți pentru banii voștri</h2>
          <p className="text-base text-muted-foreground">
            {p.collabs.length > 0
              ? `Prețul final și ce a adus ${firstName(p.name)} la colaborările de până acum.`
              : `Prețul final. ${firstName(p.name)} e nou pe Pairo: rezultatele apar aici după prima colaborare.`}
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {p.offers.map((o, i) => <OfferRow key={o.deliverable} offer={o} p={p} first={i === 0} chat={chat} />)}
        </ul>
        <p className="text-sm text-muted-foreground">
          {p.collabs.length > 0 && "Sunt rezultate din trecut, nu o garanție. "}Banii stau la Pairo și ajung la creator doar după ce primiți clipul.
        </p>
      </section>
      {r.collabs > 0 && (
        <PlainStats
          items={[
            ...(r.roas !== null ? [{ value: leiBack(r.roas), label: "primiți înapoi pentru fiecare leu dat", good: r.roas > 1 }] : []),
            { value: formatNumber(r.sales), label: "vânzări aduse firmelor, cu cod" },
            { value: formatNumber(r.collabs), label: collabsLabel(r.collabs, p.profitable) },
          ]}
        />
      )}
      <ReviewQuotes title="Ce spun firmele" collabs={p.collabs} empty="Încă nicio recenzie: apare aici după prima colaborare." />
      {p.style && (
        <StyleSection
          style={p.style}
          fit={viewerBusiness === DEMO_BUSINESS ? p.styleFit : null}
          businessName={viewerBusiness ? (businessById(viewerBusiness)?.name ?? null) : null}
        />
      )}
      <SafeList lines={creatorSafeLines(p)} />
    </Layout>
  );
}

export function BusinessProfileScreen({ me, businessId }: { me: Me; businessId: string }) {
  const p = businessProfileView(businessId);
  if (!p) return <NotFound what="firma" href="/afaceri" />;
  const seller = SELLERS.includes(me.role) && me.profileId ? me.profileId : null;
  const industry = p.industryText || NICHE_LABELS[p.industry];
  const owner = me.role === "business" && (me.profileId && businessById(me.profileId) ? me.profileId : DEMO_BUSINESS) === p.id;
  const lines: SafeLine[] = p.trust.facts.map((f) => ({ text: f.text, declared: f.source === "declared" }));
  return (
    <Layout
      aside={
        <ProfileIdentity
          id={p.id} name={p.name} subtitle={`${p.city} · ${industry}`} bio={p.bio} trust={p.trust.level} reviews={p.reviews}
          accounts={p.socials} website={p.website} chatKey={seller ? chatKey(p.id, seller) : null}
          backHref={seller ? "/afaceri" : "/centru"} backLabel={seller ? "Toate firmele" : "Înapoi acasă"}
        >
          {p.offerings.length > 0 && <div className="flex flex-wrap gap-2">{p.offerings.map((o) => <Chip key={o} outline>{OFFERING_LABELS[o]}</Chip>)}</div>}
        </ProfileIdentity>
      }
    >
      {p.collabs.length > 0 && (
        <PlainStats
          items={[
            { value: formatNumber(p.creatorsWorkedWith), label: p.creatorsWorkedWith === 1 ? "creator plătit prin Pairo" : "creatori plătiți prin Pairo" },
            ...(p.averagePaidLei !== null ? [{ value: formatLei(p.averagePaidLei), label: "plătiți în medie pe o colaborare" }] : []),
            { value: formatNumber(p.results.sales), label: "vânzări venite din clipurile creatorilor", good: p.results.sales > 0 },
          ]}
        />
      )}
      {p.openBriefs.length > 0 && (
        <section className="flex flex-col gap-4 rounded-lg border border-primary/30 bg-primary/5 p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Ce caută acum</h2>
          <ul className="flex flex-col gap-3">
            {p.openBriefs.map((b) => (
              <li key={b.id} className={`flex flex-col gap-3 rounded-md border border-transparent bg-card p-4 hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between ${LIFT}`}>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-base font-medium">{b.idea}</span>
                  <span className="text-sm text-muted-foreground">
                    {b.deliverables.map((d) => DELIVERABLE_LABELS[d]).join(", ")} · {b.platforms.map((x) => PLATFORM_LABELS[x]).join(", ")}
                  </span>
                </span>
                <span className="flex shrink-0 items-center justify-between gap-4">
                  <span className="font-mono text-base tabular-nums">{formatLei(b.budget.min)} – {formatLei(b.budget.max)}</span>
                  {seller && <ButtonLink href="/cereri" variant="secondary">Vezi cererea</ButtonLink>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ProfileSection title="Despre colaborare">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Fact label="Ce vrea să obțină">{p.goals.map((g) => GOAL_LABELS[g]).join(" · ")}</Fact>
          {p.successMetric && <Fact label="Cum măsoară rezultatul">{METRIC_LABELS[p.successMetric]}</Fact>}
          <Fact label="Buget pe colaborare">{formatLei(p.budget.min)} – {formatLei(p.budget.max)}</Fact>
          <Fact label="Unde vinde">{REACH_LABELS[p.reach].title}</Fact>
          {p.customer && <Fact label="Clientul tipic">{AGE_LABELS[p.customer.ageRange]} ani</Fact>}
        </dl>
      </ProfileSection>
      {owner && p.insight && <OwnerInsight insight={p.insight} reviews={p.shopReviews} />}
      <ReviewQuotes title="Ce spun creatorii" collabs={p.collabs} empty="Încă nicio recenzie de la creatori." />
      <SafeList lines={lines} />
    </Layout>
  );
}
