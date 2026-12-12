"use client";
/**
 * Home widgets on /centru, on top of a9's swipe data (src/ui/swipe): the latest requests and 3 recommendations.
 * "Interesat" keeps the card where it is (no new list loads); "Nu" removes it and the next one in the order moves up.
 * Full pages: /cereri and /creatori (business), /afaceri (creator).
 */
import Link from "next/link";
import { useState } from "react";
import type { Me } from "@contract/api";
import { Button } from "../components/button";
import { Panel, StateBadge } from "../components/states";
import { formatLei, formatLeiPrecise, formatNumber } from "../format";
import { DELIVERABLE_LABEL, NICHE_LABEL } from "../labels";
import { businessById, creatorName, opportunitiesFor, recommendedCreators, sellerFor, type SellerRole } from "../swipe/logic";
import { RoasBadge } from "../swipe/parts";
import { Portrait } from "../swipe/portrait";
import { openChat } from "../swipe/chat";
import { profileHrefFor } from "../profile/profile-data";
import { chatKey, requestsForBusiness, requestsForSeller, swipe, useSwipe, type SwipeRequest } from "../swipe/store";
import { SectionTitle } from "./parts";

const STATUS: Record<SwipeRequest["status"], { tone: "info" | "success" | "neutral"; label: string }> = {
  pending: { tone: "info", label: "Nouă" },
  accepted: { tone: "success", label: "Acceptată" },
  declined: { tone: "neutral", label: "Refuzată" },
};

/** The person's portrait when there is one (a9's demo photos), initials otherwise. */
export function Face({ id, name }: { id: string; name: string }) {
  return <Portrait id={id} name={name} className="size-12 shrink-0 rounded-full" textClass="text-base" />;
}

function MoreLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="self-start text-base font-medium text-primary underline-offset-4 hover:underline">{children}</Link>;
}

function YesNo({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <div className="flex gap-2">
      <Button variant="secondary" onClick={onNo}>Nu</Button>
      <Button onClick={onYes}>Interesat</Button>
    </div>
  );
}

export function BusinessRequests({ businessId }: { businessId: string }) {
  const state = useSwipe();
  const all = requestsForBusiness(state, businessId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pending = all.filter((r) => r.status === "pending");
  const shown = (pending.length > 0 ? pending : all).slice(0, 3);
  return (
    <Panel className="flex flex-col gap-4">
      <SectionTitle>Cereri {pending.length > 0 && <StateBadge tone="info">{`${pending.length} noi`}</StateBadge>}</SectionTitle>
      {shown.length === 0 ? (
        <p className="text-base text-muted-foreground">Nicio cerere încă. Creatorii vă scriu când brieful vostru li se potrivește.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {shown.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 py-3">
              <div className="flex items-center gap-4">
                <Face id={r.creatorId} name={creatorName(r.creatorId)} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link href={profileHrefFor(r.creatorId)} className="font-semibold underline-offset-4 hover:underline">{creatorName(r.creatorId)}</Link>
                  <span className="text-sm text-muted-foreground">{DELIVERABLE_LABEL[r.deliverable]} · <span className="font-mono tabular-nums">{formatLei(r.priceLei)}</span></span>
                </div>
                {r.status !== "pending" && <StateBadge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</StateBadge>}
              </div>
              {r.status === "pending" && (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => swipe.decide(r.id, businessId, "accepted")}>Acceptați</Button>
                  <Button variant="secondary" onClick={() => swipe.decide(r.id, businessId, "declined")}>Refuzați</Button>
                  <Button variant="ghost" onClick={() => openChat(chatKey(businessId, r.creatorId))}>Mesaj</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <MoreLink href="/cereri">{`Toate cererile (${all.length})`}</MoreLink>
    </Panel>
  );
}

export function BusinessRecommended({ businessId }: { businessId: string }) {
  const state = useSwipe();
  const interest = state.interest[businessId] ?? {};
  const pool = recommendedCreators(businessId, 20);
  const slots = pool.filter((r) => interest[r.id] !== "no").slice(0, 3).map((r) => r.id);
  return (
    <Panel className="flex flex-col gap-4">
      <SectionTitle featureId="matching">Creatori recomandați</SectionTitle>
      {slots.length === 0 && <p className="text-base text-muted-foreground">Ați văzut toate recomandările de azi.</p>}
      <ul className="flex flex-col divide-y divide-border">
        {slots.map((id) => {
          const row = pool.find((r) => r.id === id);
          if (!row) return null;
          return (
            <li key={id} className="flex flex-col gap-3 py-4">
              <div className="flex flex-wrap items-start gap-4">
                <Face id={row.id} name={row.name} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link href={profileHrefFor(row.id)} className="font-semibold underline-offset-4 hover:underline">{row.name}</Link>
                  <span className="text-sm text-muted-foreground">{row.city} · {row.niches.map((n) => NICHE_LABEL[n]).join(", ")} · {formatNumber(row.followers)} urmăritori</span>
                  <span className="text-sm">
                    {formatNumber(row.results.sales)} vânzări în {row.results.collabs} colaborări
                    {row.results.costPerSale !== null && <> · <span className="font-mono tabular-nums">{formatLeiPrecise(row.results.costPerSale)}</span> pe vânzare</>}
                  </span>
                </div>
                <RoasBadge roas={row.results.roas} />
              </div>
              {interest[id] === "yes" ? <span className="self-start"><StateBadge tone="success" icon="circle-check">Interesat</StateBadge></span> : <YesNo onYes={() => swipe.interest(businessId, id, "yes")} onNo={() => swipe.interest(businessId, id, "no")} />}
            </li>
          );
        })}
      </ul>
      <MoreLink href="/creatori">Toți creatorii cu rezultate</MoreLink>
    </Panel>
  );
}

export function CreatorRequests({ me }: { me: Me }) {
  const state = useSwipe();
  const seller = sellerFor(me.role as SellerRole, me.profileId);
  const all = requestsForSeller(state, seller.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <Panel className="flex flex-col gap-4">
      <SectionTitle>Cererile mele</SectionTitle>
      {all.length === 0 ? (
        <p className="text-base text-muted-foreground">Încă nicio cerere. Apăsați „Interesat” la o firmă recomandată.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {all.slice(0, 3).map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 py-3">
              <Face id={r.businessId} name={businessById(r.businessId)?.name ?? "Firmă"} />
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={profileHrefFor(r.businessId)} className="font-semibold underline-offset-4 hover:underline">{businessById(r.businessId)?.name ?? "Firmă"}</Link>
                <span className="text-sm text-muted-foreground">{DELIVERABLE_LABEL[r.deliverable]} · <span className="font-mono tabular-nums">{formatLei(r.priceLei)}</span></span>
              </div>
              <StateBadge tone={STATUS[r.status].tone}>{r.status === "pending" ? "Trimisă" : STATUS[r.status].label}</StateBadge>
              <Button variant="ghost" onClick={() => openChat(chatKey(r.businessId, seller.id))}>Mesaj</Button>
            </li>
          ))}
        </ul>
      )}
      <MoreLink href="/afaceri">{`Toate cererile (${all.length})`}</MoreLink>
    </Panel>
  );
}

export function CreatorRecommended({ me }: { me: Me }) {
  const state = useSwipe();
  const seller = sellerFor(me.role as SellerRole, me.profileId);
  const passed = new Set(state.passed[seller.id] ?? []);
  // Applied here, in this visit: the card stays with "Cerere trimisă"; applied before: it lives in "Cererile mele".
  const [openedAt] = useState(() => new Date().toISOString());
  const mine = requestsForSeller(state, seller.id);
  const appliedBefore = new Set(mine.filter((r) => r.createdAt < openedAt).map((r) => r.briefId));
  const applied = new Set(mine.map((r) => r.briefId));
  const all = opportunitiesFor(seller);
  const slots = all.filter((o) => !passed.has(o.brief.id) && !appliedBefore.has(o.brief.id)).slice(0, 3).map((o) => o.brief.id);
  return (
    <Panel className="flex flex-col gap-4">
      <SectionTitle featureId="matching">Firme recomandate</SectionTitle>
      {slots.length === 0 && <p className="text-base text-muted-foreground">Ați văzut tot ce se potrivește acum.</p>}
      <ul className="flex flex-col divide-y divide-border">
        {slots.map((briefId) => {
          const o = all.find((x) => x.brief.id === briefId);
          if (!o) return null;
          return (
            <li key={briefId} className="flex flex-col gap-3 py-4">
              <div className="flex flex-wrap items-start gap-4">
                <Face id={o.business.id} name={o.business.name} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link href={profileHrefFor(o.business.id)} className="font-semibold underline-offset-4 hover:underline">{o.business.name}</Link>
                  <span className="text-sm text-muted-foreground">{o.business.location.city} · {NICHE_LABEL[o.business.industry]}</span>
                  <span className="text-sm">{DELIVERABLE_LABEL[o.deliverable]} · <span className="font-mono tabular-nums">{formatLei(o.priceLei)}</span> · potrivire {o.score}</span>
                </div>
              </div>
              {applied.has(briefId) ? (
                <span className="self-start"><StateBadge tone="success" icon="circle-check">Cerere trimisă</StateBadge></span>
              ) : (
                <YesNo onYes={() => swipe.apply(seller.id, briefId, o.deliverable, o.priceLei)} onNo={() => swipe.pass(seller.id, briefId)} />
              )}
            </li>
          );
        })}
      </ul>
      <MoreLink href="/afaceri">Toate firmele potrivite</MoreLink>
    </Panel>
  );
}
