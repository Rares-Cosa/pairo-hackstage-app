"use client";
/** Homes for the videographer, the artist and the event (FICTIONAL seed profiles; a new account sees the demo one). */
import type { Me } from "@contract/api";
import { ARTIST_RATINGS, ARTISTS, BRIEFS, BUSINESSES, EVENTS, VIDEOGRAPHER_RATINGS, VIDEOGRAPHERS } from "../../../demo/seed";
import { ButtonLink } from "../components/button";
import { Panel, StateBadge } from "../components/states";
import { formatDate, formatLei, formatNumber } from "../format";
import { DELIVERABLE_LABELS, EVENT_KIND_LABELS, GENRE_LABELS, NICHE_LABELS, SEEKING_LABELS, SPECIALTY_LABELS } from "../onboarding/labels";
import { DemoNote, KpiTile, SectionTitle, VoiceCard } from "./parts";
import type { Kpi } from "./types";

export type PartyRoleHome = "videographer" | "artist" | "event";

const declared = (label: string, value: string): Kpi["provenance"] => ({ formula: "din profil", inputs: [{ label, value, source: "declared" }], confidence: "medium" });
const ratingText = (r?: { average: number | null; count: number }) => (r?.average != null ? `${r.average.toFixed(1).replace(".", ",")} din 5` : "–");

type Home = { title: string; subtitle: string; kpis: Kpi[]; listTitle: string; list: { id: string; title: string; detail: string }[]; extra?: React.ReactNode };

function videographerHome(id: string | null): Home & { isDemo: boolean } {
  const v = VIDEOGRAPHERS.find((x) => x.id === id) ?? VIDEOGRAPHERS[0];
  const r = VIDEOGRAPHER_RATINGS[v?.id ?? ""];
  const briefs = BRIEFS.filter((b) => b.seeking.includes("videographer") || b.deliverables.includes("video-shoot"));
  return {
    isDemo: !VIDEOGRAPHERS.some((x) => x.id === id),
    title: v?.displayName ?? "Videograf",
    subtitle: `${v?.location.city ?? ""} · ${v?.specialties.map((s) => SPECIALTY_LABELS[s]).join(", ") ?? ""}`,
    kpis: [
      { id: "clip", label: "Preț pe clip", value: formatLei(v?.prices.perClip ?? 0), detail: `Zi întreagă: ${formatLei(v?.prices.fullDay ?? 0)}`, provenance: declared("Prețuri", `${v?.prices.perClip} / ${v?.prices.halfDay} / ${v?.prices.fullDay} lei`) },
      { id: "days", label: "Livrare", value: `${v?.deliveryDays ?? 0} zile`, detail: "De la filmare la clipurile finale", provenance: declared("Zile de livrare", String(v?.deliveryDays)) },
      { id: "radius", label: "Raza de deplasare", value: `${v?.travelRadiusKm ?? 0} km`, detail: `Din ${v?.location.city ?? ""}`, provenance: declared("Raza", `${v?.travelRadiusKm} km`) },
      { id: "rating", label: "Rating", value: ratingText(r), detail: r?.count ? `${r.count} recenzii` : "Încă fără recenzii", provenance: { formula: "media stelelor primite", inputs: [{ label: "Recenzii", value: String(r?.count ?? 0), source: "measured" }], confidence: (r?.count ?? 0) >= 3 ? "high" : "low" } },
    ],
    listTitle: "Briefuri care caută filmare",
    list: briefs.map((b) => ({ id: b.id, title: b.idea, detail: `${b.location?.city ?? "Online"} · până la ${formatLei(b.budget.max)}` })),
  };
}

function artistHome(id: string | null): Home & { isDemo: boolean } {
  const a = ARTISTS.find((x) => x.id === id) ?? ARTISTS[0];
  const r = ARTIST_RATINGS[a?.id ?? ""];
  const followers = a?.platforms.reduce((t, p) => t + p.followers, 0) ?? 0;
  const briefs = BRIEFS.filter((b) => b.seeking.includes("artist"));
  return {
    isDemo: !ARTISTS.some((x) => x.id === id),
    title: a?.displayName ?? "Artist",
    subtitle: `${a?.location.city ?? ""} · ${a?.genres.map((g) => GENRE_LABELS[g]).join(", ") ?? ""}`,
    kpis: [
      { id: "price", label: "De la", value: formatLei(Math.min(...(a?.deliverables.map((d) => d.priceFrom) ?? [0]))), detail: a?.deliverables.map((d) => DELIVERABLE_LABELS[d.deliverable]).join(", ") ?? "", provenance: declared("Prețuri", a?.deliverables.map((d) => `${DELIVERABLE_LABELS[d.deliverable]} ${d.priceFrom} lei`).join(", ") ?? "") },
      { id: "followers", label: "Urmăritori", value: formatNumber(followers), detail: "Pe toate platformele", provenance: declared("Platforme", a?.platforms.map((p) => `${p.platform} ${p.followers}`).join(", ") ?? "") },
      { id: "booked", label: "Date ocupate", value: String(a?.bookedDates.length ?? 0), detail: a?.bookedDates.map(formatDate).join(", ") || "Liber", provenance: declared("Calendar", a?.bookedDates.join(", ") || "–") },
      { id: "rating", label: "Rating", value: ratingText(r), detail: r?.count ? `${r.count} recenzii` : "Încă fără recenzii", provenance: { formula: "media stelelor primite", inputs: [{ label: "Recenzii", value: String(r?.count ?? 0), source: "measured" }], confidence: (r?.count ?? 0) >= 3 ? "high" : "low" } },
    ],
    listTitle: "Briefuri care caută un artist",
    list: briefs.map((b) => ({ id: b.id, title: b.idea, detail: `${b.location?.city ?? "Online"} · până la ${formatLei(b.budget.max)}` })),
  };
}

function eventHome(id: string | null): Home & { isDemo: boolean } {
  const e = EVENTS.find((x) => x.id === id) ?? EVENTS[0];
  const sponsors = BUSINESSES.filter((b) => b.goals.includes("event-promotion") || (e?.niches.includes(b.industry) ?? false));
  return {
    isDemo: !EVENTS.some((x) => x.id === id),
    title: e?.name ?? "Eveniment",
    subtitle: `${e ? EVENT_KIND_LABELS[e.kind] : ""} · ${e?.location.city ?? ""} · ${e ? formatDate(e.date) : ""}`,
    kpis: [
      { id: "audience", label: "Public așteptat", value: formatNumber(e?.expectedAudience ?? 0), detail: "Persoane", provenance: declared("Public", String(e?.expectedAudience)) },
      { id: "packages", label: "Pachete de sponsorizare", value: String(e?.sponsorPackages.length ?? 0), detail: e?.sponsorPackages.map((p) => formatLei(p.priceLei)).join(" · ") ?? "", provenance: declared("Pachete", e?.sponsorPackages.map((p) => p.name).join(", ") ?? "") },
      { id: "seeking", label: "Căutați", value: String(e?.seeking.length ?? 0), detail: e?.seeking.map((s) => SEEKING_LABELS[s as keyof typeof SEEKING_LABELS]).join(", ") ?? "", provenance: declared("Căutați", e?.seeking.join(", ") ?? "") },
      { id: "niches", label: "Nișe", value: String(e?.niches.length ?? 0), detail: e?.niches.map((n) => NICHE_LABELS[n]).join(", ") ?? "", provenance: declared("Nișe", e?.niches.join(", ") ?? "") },
    ],
    listTitle: "Firme care ar putea sponsoriza",
    list: sponsors.map((b) => ({ id: b.id, title: b.name, detail: `${b.location.city} · ${NICHE_LABELS[b.industry]} · buget ${formatLei(b.budget.min)}–${formatLei(b.budget.max)}` })),
    extra: (
      <Panel className="flex flex-col gap-4">
        <SectionTitle>Pachetele voastre</SectionTitle>
        {e?.sponsorPackages.map((p) => (
          <div key={p.name} className="flex flex-col gap-1 border-b border-border pb-4 last:border-0 last:pb-0">
            <span className="flex justify-between gap-4 font-semibold">{p.name}<span className="font-mono tabular-nums">{formatLei(p.priceLei)}</span></span>
            <span className="text-sm text-muted-foreground">{p.includes.join(" · ")}</span>
          </div>
        ))}
      </Panel>
    ),
  };
}

const BUILDERS = { videographer: videographerHome, artist: artistHome, event: eventHome } as const;
const ROLE_BADGE = { videographer: "Videograf", artist: "Artist", event: "Eveniment" } as const;

export function PartyHome({ role, me }: { role: PartyRoleHome; me: Me }) {
  const home = BUILDERS[role](me.profileId);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="self-start"><StateBadge tone="info" icon="users">{ROLE_BADGE[role]}</StateBadge></span>
          <h1 className="text-2xl font-semibold">{home.title}</h1>
          <span className="text-base text-muted-foreground">{home.subtitle}</span>
        </div>
        <ButtonLink href="/oferte" variant="secondary">Ofertele mele</ButtonLink>
      </div>
      {home.isDemo && <DemoNote>Vedeți profilul demo pentru acest rol (date fictive).</DemoNote>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{home.kpis.map((k) => <KpiTile key={k.id} kpi={k} />)}</div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <Panel className="flex flex-col gap-4">
            <SectionTitle featureId={role === "videographer" ? "m2" : "matching"}>{home.listTitle}</SectionTitle>
            {home.list.length === 0 ? <p className="text-base text-muted-foreground">Niciunul acum.</p> : (
              <ul className="flex flex-col gap-4">
                {home.list.map((item) => (
                  <li key={item.id} className="flex flex-col gap-1 border-b border-border pb-4 last:border-0 last:pb-0">
                    <span className="text-base">{item.title}</span>
                    <span className="text-sm text-muted-foreground">{item.detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          {home.extra}
        </div>
        <div className="self-start"><VoiceCard /></div>
      </div>
      <DemoNote />
    </div>
  );
}
