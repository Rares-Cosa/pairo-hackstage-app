"use client";
/**
 * End of onboarding: saves the profile, shows the computed category and runs "Analizează automat" (M6, decision 6)
 * on its own; the person then goes to their home page.
 */
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Role } from "@contract/domain";
import type { StyleProfile } from "@contract/style";
import { OnboardingError, analyzeStyle, hasStyle, saveProfile } from "./api";
import { mainFollowers, type Answers } from "./flow";
import {
  BUDGET_LABELS,
  DELIVERABLE_LABELS,
  EQUIPMENT_LABELS,
  GENDER_CHOICES,
  GOAL_LABELS,
  NICHE_LABELS,
  SPECIALTY_LABELS,
  lei,
  num,
  pct,
} from "./labels";
import { AlertIcon, Button, type Tone } from "./parts";
import { buildProfile, categoryOf, engagementRate } from "./profile";

/** Where each role lands after onboarding (the app's pages, branch app-design-functions). */
/** Every role lands on its command centre: /centru picks the right screen for the role. */
const HOME = "/centru";

type Save = { state: "saving" } | { state: "saved"; id: string; mock: boolean } | { state: "error"; message: string; needsLogin?: boolean };

function factsFor(role: Role, a: Answers): [string, string][] {
  const gender = (id: string | null) => GENDER_CHOICES.find((g) => g.id === id)?.label ?? "";
  const prices = Object.entries(a.prices).filter(([, v]) => (v ?? 0) > 0) as [keyof typeof DELIVERABLE_LABELS, number][];
  switch (role) {
    case "creator":
      return [
        ["Urmăritori (cea mai mare platformă)", num(mainFollowers(a))],
        ["Engagement", pct(engagementRate(a))],
        ["Nișe", a.niches.map((n) => NICHE_LABELS[n]).join(", ")],
        ...(a.bio.trim() ? [["Ce faci", a.bio.trim()] as [string, string]] : []),
        ["Publicul", a.ageRange ? `${a.ageRange} ani · ${gender(a.gender)} · ${a.topCities.join(", ")}` : "sărit"],
        ["De la", prices.length ? lei(Math.min(...prices.map(([, v]) => v))) : "—"],
      ];
    case "business":
      return [
        ["Obiective", a.goals.map((g) => GOAL_LABELS[g]).join(", ")],
        ["Buget pe colaborare", a.budgetBand ? (BUDGET_LABELS[a.budgetBand] ?? "") : "—"],
        ["Client tipic", a.ageRange ? `${a.ageRange} ani · ${gender(a.gender)}` : "sărit"],
      ];
    case "videographer":
      return [
        ["Filmează", a.specialties.map((s) => SPECIALTY_LABELS[s]).join(", ")],
        ["Echipament", a.equipment ? EQUIPMENT_LABELS[a.equipment].title : "—"],
        ["Prețuri", `clip ${lei(a.videoPrices.perClip ?? 0)} · ½ zi ${lei(a.videoPrices.halfDay ?? 0)} · zi ${lei(a.videoPrices.fullDay ?? 0)}`],
        ["Livrează în", `${a.deliveryDays ?? "—"} zile`],
      ];
    default:
      return prices.map(([d, v]) => [DELIVERABLE_LABELS[d], `de la ${lei(v)}`]);
  }
}

export function EndScreen({ role, answers, tone, headingRef }: { role: Role; answers: Answers; tone: Tone; headingRef: RefObject<HTMLHeadingElement | null> }) {
  const router = useRouter();
  const [save, setSave] = useState<Save>({ state: "saving" });
  const [attempt, setAttempt] = useState(0);
  const category = categoryOf(role, answers);
  const built = useMemo(() => buildProfile(role, answers), [role, answers]);
  const status: Save = built.ok ? save : { state: "error", message: built.error };

  // One request per attempt, even when React runs the effect twice (dev): the promise is kept, not re-sent.
  const inflight = useRef<{ attempt: number; promise: ReturnType<typeof saveProfile> } | null>(null);
  useEffect(() => {
    if (!built.ok) return;
    if (inflight.current?.attempt !== attempt) inflight.current = { attempt, promise: saveProfile(built.body) };
    let alive = true;
    inflight.current.promise
      .then((r) => alive && setSave({ state: "saved", id: r.data, mock: r.mock }))
      .catch((e: unknown) =>
        alive &&
        setSave(
          e instanceof OnboardingError
            ? { state: "error", message: e.message, needsLogin: e.needsLogin }
            : { state: "error", message: "Nu am putut salva profilul." },
        ),
      );
    return () => {
      alive = false;
    };
  }, [built, attempt]);

  const retry = () => {
    setSave({ state: "saving" });
    setAttempt((n) => n + 1);
  };

  const finish = () => {
    sessionStorage.removeItem("collably-onboarding");
    router.push(HOME);
  };

  return (
    <div>
      <p className="ob-label">Profilul tău</p>
      <h1 ref={headingRef} tabIndex={-1} className="ob-headline mt-3 text-2xl outline-none">
        Ești gata.
      </h1>

      <div className="ob-rise mt-6 rounded-lg border border-border bg-card p-6">
        <span className="ob-label">Categoria ta</span>
        <p className="ob-headline mt-2 text-xl">{[category.title, ...category.facts].join(" · ")}</p>
        <dl className="ob-stagger mt-3">
          {factsFor(role, answers).map(([k, v]) => (
            <div key={k} className="ob-rise flex justify-between gap-3 border-t border-border py-3 text-sm">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {status.state === "error" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive bg-destructive-soft p-4" role="alert">
          <p className="inline-flex items-center gap-2 text-sm text-destructive-text">
            <AlertIcon />
            {status.message}
          </p>
          {status.needsLogin ? (
            <Link href="/intra" className="ob-press inline-flex h-14 items-center rounded-full border border-input px-8 text-base font-bold hover:border-foreground">
              Intră în cont
            </Link>
          ) : (
            <Button variant="ghost" onClick={retry}>
              Reîncearcă
            </Button>
          )}
        </div>
      )}

      {hasStyle(role) && status.state === "saved" && <StyleBox role={role} id={status.id} answers={answers} />}
      {status.state === "saved" && status.mock && (
        <p className="mt-3 text-xs text-muted-foreground">Mod local: serverul nu are încă ruta profilului; răspunsurile au rămas în browser.</p>
      )}

      <div className="mt-8 flex justify-end max-lg:[&>*]:flex-1">
        <Button variant={tone} onClick={finish} state={status.state === "saving" ? "loading" : "idle"} disabled={status.state === "error"}>
          Vezi primele potriviri →
        </Button>
      </div>
    </div>
  );
}

/** "Analizează automat": starts by itself, scans once, then shows palette, tone and content, each marked AI. */
function StyleBox({ role, id, answers }: { role: "creator" | "business" | "videographer"; id: string; answers: Answers }) {
  const [style, setStyle] = useState<StyleProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const started = useRef(false);

  const run = () => {
    if (started.current) return;
    started.current = true;
    setScanning(true);
    setError(null);
    analyzeStyle(role, id, answers)
      .then((r) => setStyle(r.data))
      .catch(() => {
        setError("Analiza nu a mers. O poți porni din nou.");
        started.current = false;
      })
      .finally(() => setScanning(false));
  };

  useEffect(() => {
    const t = setTimeout(run, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const conf = (field: "palette" | "tone" | "content") => Math.round((style?.confidence[field] ?? 0) * 100);
  const tone = style?.tone;
  const toneText = tone ? `${(tone.calmEnergetic ?? 3) >= 4 ? "energic" : "calm"}, ${(tone.formalRelaxed ?? 3) >= 4 ? "prietenos" : "elegant"}` : "";

  return (
    <div className={`ob-rise relative mt-4 overflow-hidden rounded-lg border border-border bg-card p-6 ${scanning ? "ob-scanning" : ""}`}>
      <div className="ob-scan" aria-hidden="true" />
      <div className="flex items-center justify-between gap-3">
        <span className="ob-label">Stilul tău · 15% din potrivire</span>
        <span className="ob-ai-tag">AI</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {style ? "Completat automat. Fiecare câmp e marcat AI și îl poți schimba oricând." : "Îl completăm automat din răspunsurile tale."}
      </p>
      {style && (
        <dl className="ob-stagger mt-3">
          {style.palette && (
            <div className="ob-rise flex items-center justify-between gap-3 border-t border-border py-3 text-sm">
              <dt className="text-muted-foreground">Paletă</dt>
              <dd className="flex items-center gap-2">
                {style.palette.map((c) => (
                  <i key={c} className="ob-swatch size-8 rounded-md border border-border" style={{ backgroundColor: c }} title={c} />
                ))}
                <span className="ob-ai-tag">AI · {conf("palette")}%</span>
              </dd>
            </div>
          )}
          {tone && (
            <div className="ob-rise flex items-center justify-between gap-3 border-t border-border py-3 text-sm">
              <dt className="text-muted-foreground">Ton</dt>
              <dd>
                {toneText} <span className="ob-ai-tag">AI · {conf("tone")}%</span>
              </dd>
            </div>
          )}
          {style.content && (
            <div className="ob-rise flex items-center justify-between gap-3 border-t border-border py-3 text-sm">
              <dt className="text-muted-foreground">Conținut</dt>
              <dd>
                {style.content.pace === "fast" ? "ritm alert" : "ritm calm"}
                {style.content.faceOnCamera ? ", cu fața în cadru" : ""} <span className="ob-ai-tag">AI · {conf("content")}%</span>
              </dd>
            </div>
          )}
        </dl>
      )}
      {error && (
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-destructive-text" role="alert">
          <AlertIcon />
          {error}
        </p>
      )}
      <div className="mt-4">
        <Button variant="ghost" block onClick={run} state={scanning ? "loading" : "idle"} disabled={Boolean(style)}>
          {style ? "Stilul se editează din profil" : "Analizează automat"}
        </Button>
      </div>
    </div>
  );
}
