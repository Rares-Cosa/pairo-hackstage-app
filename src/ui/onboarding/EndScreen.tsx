"use client";
/**
 * End of onboarding: saves the profile, shows the computed category and runs "Analizează automat" (M6, decision 6)
 * on its own; the person then goes to their home page.
 */
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Role } from "@contract/domain";
import { OnboardingError, saveProfile } from "./api";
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
