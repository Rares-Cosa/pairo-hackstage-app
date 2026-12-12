"use client";
/**
 * Onboarding after login (`/onboarding?rol=<rol>`): one question per screen, then the end screen.
 * Layout and motion follow the approved Collably prototype (_landing-local/app.html).
 */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { SIGNUP_ROLES } from "@contract/api";
import type { Role } from "@contract/domain";
import { currentUser } from "./api";
import { EndScreen } from "./EndScreen";
import { EMPTY_ANSWERS, STEPS, missing, type Answers } from "./flow";
import { ROLE_LABELS } from "./labels";
import { Button, Mark, type Tone } from "./parts";
import { BUSINESS_SCREENS } from "./steps-business";
import { CREATOR_SCREENS } from "./steps-creator";
import { OTHER_SCREENS } from "./steps-other";
import type { StepProps, StepScreen, StepScreens } from "./steps-shared";

const SCREENS: StepScreens = { ...CREATOR_SCREENS, ...BUSINESS_SCREENS, ...OTHER_SCREENS };
const STORE = "collably-onboarding";

/**
 * The landing's role links say "brand"; the contract says "business". Only the sign-up roles (influencer,
 * business) are taken from the link; any other role comes from the logged-in account.
 */
export function roleFrom(param: string | undefined): Role | null {
  if (param === "brand") return "business";
  return (SIGNUP_ROLES as readonly string[]).includes(param ?? "") ? (param as Role) : null;
}

export const toneFor = (role: Role): Tone => (role === "creator" || role === "event" ? "coral" : "violet");

const LITE_KEY = "collably-lite";
const subscribeLite = (onChange: () => void) => {
  window.addEventListener("collably-lite", onChange);
  return () => window.removeEventListener("collably-lite", onChange);
};

/** "Mod ușor": no motion, remembered in the browser (shared with the landing's prototype key). */
function useLite() {
  const lite = useSyncExternalStore(subscribeLite, () => localStorage.getItem(LITE_KEY) === "1", () => false);
  useEffect(() => {
    document.documentElement.classList.toggle("ob-lite", lite);
  }, [lite]);
  const toggleLite = () => {
    localStorage.setItem(LITE_KEY, lite ? "0" : "1");
    window.dispatchEvent(new Event("collably-lite"));
  };
  return { lite, toggleLite };
}

export function Onboarding({ roleParam }: { roleParam?: string }) {
  const [role, setRole] = useState<Role | null>(roleFrom(roleParam));
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"loading" | "questions" | "final" | "nobody">("loading");
  const [hintText, setHintText] = useState("");
  const [motion, setMotion] = useState<"fwd" | "back">("fwd");
  const [shake, setShake] = useState(0);
  const { lite, toggleLite } = useLite();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Who is logged in (email → display name); the role comes from ?rol= or, without it, from the account.
  useEffect(() => {
    let alive = true;
    currentUser().then((me) => {
      if (!alive) return;
      const saved = sessionStorage.getItem(STORE);
      const restored: Answers = saved ? { ...EMPTY_ANSWERS, ...(JSON.parse(saved) as Partial<Answers>) } : EMPTY_ANSWERS;
      setAnswers({ ...restored, email: me?.email ?? restored.email });
      const r = role ?? me?.role ?? null;
      setRole(r);
      setPhase(r ? "questions" : "nobody");
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "loading") sessionStorage.setItem(STORE, JSON.stringify(answers));
  }, [answers, phase]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [index, phase]);

  const set = useCallback((patch: Partial<Answers>) => {
    setAnswers((prev) => ({ ...prev, ...patch }));
    setHintText("");
  }, []);

  const steps = role ? STEPS[role] : [];
  const step = steps[index];

  const go = (to: number, dir: "fwd" | "back") => {
    setMotion(dir);
    setHintText("");
    if (to >= steps.length) setPhase("final");
    else if (to >= 0) setIndex(to);
  };
  const next = () => {
    if (!role || !step) return;
    const problem = missing(step.id, answers, role);
    if (problem) {
      setHintText(problem);
      setShake((n) => n + 1);
      return;
    }
    go(index + 1, "fwd");
  };
  const back = useCallback(() => {
    if (phase === "final") {
      setMotion("back");
      setPhase("questions");
    } else if (index > 0) go(index - 1, "back");
    else window.history.back();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") back();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [back]);

  const tone = role ? toneFor(role) : "violet";
  const total = steps.length;
  const done = phase === "final" ? total : index;

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-2">
      <div className="ob-spot" aria-hidden="true" />
      <Side />
      <main className="relative z-10 flex min-h-dvh flex-col px-6 py-6 lg:px-16 lg:py-12">
        <div className="flex min-h-11 items-center gap-4">
          {phase === "questions" || phase === "final" ? (
            <>
              <button type="button" onClick={back} className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
                ← Înapoi
              </button>
              <div className="h-2 max-w-80 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done + (phase === "final" ? 0 : 1)} aria-label="Progres">
                <div className="ob-progress h-full rounded-full" style={{ transform: `scaleX(${total ? (done + (phase === "final" ? 0 : 1)) / total : 0})` }} />
              </div>
              <span className="min-w-16 text-right font-mono text-xs text-muted-foreground">
                {phase === "final" ? "Gata" : `${index + 1} din ${total}`}
              </span>
            </>
          ) : (
            <span className="flex-1" />
          )}
          <button type="button" aria-pressed={lite} onClick={toggleLite} className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" title="Fără animații, pentru calculatoare mai lente">
            {lite ? "Mod ușor: pornit" : "Mod ușor"}
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <section key={`${phase}-${index}`} className={`w-full max-w-xl ${motion === "fwd" ? "ob-in" : "ob-in-back"}`} aria-live="polite">
            {phase === "loading" && <p className="text-muted-foreground">Se încarcă…</p>}
            {phase === "nobody" && <Nobody />}
            {phase === "questions" && role && step && (
              <>
                <p className="ob-label">
                  {ROLE_LABELS[role].title} · întrebarea {index + 1}
                </p>
                <StepView screen={SCREENS[step.id]} props={{ a: answers, set, role, tone, hint: setHintText }} headingRef={headingRef} shake={shake} />
                <p className="mt-3 min-h-5 text-sm text-muted-foreground" role="status">
                  {hintText}
                </p>
                <div className="mt-8 flex items-center justify-between gap-3 max-lg:[&>*]:flex-1">
                  {step.optional ? (
                    <Button variant="ghost" onClick={() => go(index + 1, "fwd")}>
                      Sari peste
                    </Button>
                  ) : (
                    <span />
                  )}
                  <Button variant={tone} onClick={next}>
                    {index === total - 1 ? "Gata" : "Continuă"} →
                  </Button>
                </div>
              </>
            )}
            {phase === "final" && role && <EndScreen role={role} answers={answers} tone={tone} headingRef={headingRef} />}
          </section>
        </div>
      </main>
    </div>
  );
}

/** One question: title, line and the body rendered as a component (its hooks belong to it, not to the page). */
function StepView({ screen, props, headingRef, shake }: { screen: StepScreen | undefined; props: StepProps; headingRef: RefObject<HTMLHeadingElement | null>; shake: number }) {
  if (!screen) return null;
  const Body = screen.Body;
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} className="ob-headline mt-3 text-2xl outline-none">
        {screen.title(props)}
      </h1>
      <p className="mt-3 text-base text-muted-foreground">{screen.line?.(props)}</p>
      <div key={shake} className={shake ? "ob-shake" : undefined}>
        <Body {...props} />
      </div>
    </>
  );
}

function Side() {
  return (
    <aside className="sticky top-0 z-10 hidden h-dvh flex-col justify-between overflow-hidden border-r border-border px-16 py-12 lg:flex">
      <Link href="/" className="ob-headline inline-flex items-center gap-3 text-xl" aria-label="Collably, prima pagină">
        <Mark />
        collably
      </Link>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element -- static asset, exact size known */}
        <img className="ob-float -ml-2 h-auto w-3/5" src="/onboarding/mark-3d.webp" alt="" width={720} height={519} />
        <p className="ob-headline mt-6 text-2xl">
          Creatorul potrivit.
          <br />
          Brandul potrivit.
          <br />
          <span className="text-primary-text">În câteva secunde.</span>
        </p>
        <p className="mt-6 max-w-sm text-lg text-muted-foreground">Răspunzi din câteva clicuri și primești primele potriviri.</p>
      </div>
      <dl className="flex flex-wrap gap-8">
        <div>
          <dt className="sr-only">Timp</dt>
          <dd className="ob-headline text-2xl">&lt; 60 s</dd>
          <dd className="text-sm text-muted-foreground">până la profil</dd>
        </div>
        <div>
          <dt className="sr-only">Comision</dt>
          <dd className="ob-headline text-2xl">10%</dd>
          <dd className="text-sm text-muted-foreground">comision, plătit de brand</dd>
        </div>
      </dl>
    </aside>
  );
}

function Nobody() {
  return (
    <div>
      <h1 className="ob-headline text-2xl">Intră întâi în cont</h1>
      <p className="mt-3 text-base text-muted-foreground">Alege rolul și emailul; durează câteva secunde, fără parolă.</p>
      <Link href="/intra" className="ob-press mt-8 inline-flex h-14 items-center rounded-full bg-primary px-8 text-base font-bold text-primary-foreground">
        Intră în Collably →
      </Link>
    </div>
  );
}
