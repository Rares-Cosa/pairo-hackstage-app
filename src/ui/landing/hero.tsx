import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "../icons";
import { HERO, type LandingProfile } from "./demo-match";
import { CtaLink, Eyebrow, Logo, LogoMark } from "./parts";
import { TypingText } from "./typing-text";

const NAV = [
  { href: "#cum", label: "Cum funcționează" },
  { href: "#module", label: "Module" },
  { href: "#roluri", label: "Pentru cine" },
  { href: "#plata", label: "Plata" },
  { href: "#preturi", label: "Prețuri" },
  { href: "#intrebari", label: "Întrebări" },
];

export function LandingNav() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav aria-label="Meniu" className="landing-glass mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full border border-border px-5">
        <Link href="/" aria-label="Pagina principală">
          <Logo />
        </Link>
        <div className="hidden items-center gap-6 text-base text-muted-foreground lg:flex">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="hover:text-foreground">
              {item.label}
            </a>
          ))}
        </div>
        <Link href="/intra" className="landing-press inline-flex h-10 items-center rounded-full bg-primary px-5 text-base font-bold text-primary-foreground">
          Intră în cont
        </Link>
      </nav>
    </header>
  );
}

function ProfileCard({ profile, label, tone, className = "" }: { profile: Pick<LandingProfile, "name" | "initials" | "detail">; label: string; tone: "primary" | "highlight"; className?: string }) {
  const initialsColor = tone === "primary" ? "text-primary-text" : "text-highlight";
  const edge = tone === "primary" ? "border-primary/40" : "border-highlight/40";
  const glow = { "--glow": tone === "primary" ? "var(--primary)" : "var(--highlight)", "--glow-delay": tone === "primary" ? "-2s" : "0s" } as CSSProperties;
  return (
    <div className={`landing-glow-card h-64 w-full rounded-lg ${className}`} style={glow}>
      <div className={`absolute inset-0 overflow-hidden rounded-lg border bg-card ${edge}`}>
        <div className={`landing-display absolute inset-0 flex items-center justify-center opacity-30 ${initialsColor}`}>{profile.initials}</div>
        <span className="landing-eyebrow absolute top-4 left-4 rounded-full bg-background/70 px-3 py-1 text-foreground">{label}</span>
        <div className="absolute inset-x-0 bottom-0 bg-background/70 p-4">
          <p className="text-xl font-bold">{profile.name}</p>
          <p className="landing-eyebrow mt-1 text-muted-foreground">{profile.detail}</p>
        </div>
      </div>
    </div>
  );
}

/** The two profiles side by side (the brand one a step lower), the match card under them: nothing overlaps. */
function MatchMockup() {
  return (
    <div className="landing-rise-2 mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="grid grid-cols-2 items-start gap-4">
        <ProfileCard profile={HERO.creator} label="Creator" tone="highlight" className="landing-float" />
        <ProfileCard profile={HERO.brand} label="Firmă" tone="primary" className="landing-float-2 mt-8" />
      </div>
      <div className="landing-glass landing-glow rounded-lg border border-primary/40 p-6">
        <div className="flex items-end justify-between gap-4">
          <p className="landing-eyebrow text-muted-foreground">Potrivire · {HERO.price} / reel</p>
          <p className="landing-display text-primary-text">{HERO.score}</p>
        </div>
        <ul className="mt-3 flex flex-col gap-2 text-base">
          {HERO.reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2">
              <Icon name="check" size={20} className="mt-0.5 shrink-0 text-primary-text" />
              {reason}
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-md bg-muted p-3 text-xs text-muted-foreground">
          <p className="landing-eyebrow mb-1 text-highlight">Brief-ul firmei</p>
          <p>
            <TypingText text={`„${HERO.idea}”`} />
          </p>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="landing-spot relative pt-36 pb-16 md:pt-44 md:pb-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="landing-rise">
          <div className="landing-eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="landing-pulse size-1.5 rounded-full bg-primary" />
              Potrivire cu AI
            </span>
            <LogoMark className="h-2.5 w-4" />
            <span>Creatori × Firme</span>
            <LogoMark className="h-2.5 w-4" />
            <span>România</span>
          </div>
          <h1 className="landing-display mt-6">
            <span className="block">Creatorul potrivit.</span>
            <span className="block">Firma potrivită.</span>
            <span className="block text-primary-text">În câteva secunde.</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl text-muted-foreground">
            Scrii brief-ul cu cuvintele tale. AI-ul găsește pe loc creatorii care chiar se potrivesc, îți spune de ce, cât costă în lei și scrie oferta în locul tău.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink role="creator" tone="highlight">Sunt creator / artist</CtaLink>
            <CtaLink role="business" tone="primary">Sunt firmă</CtaLink>
          </div>
          <Eyebrow tone="muted">
            <span className="mt-5 block">Fără mesaje la rece · Fără tabele · Fără parolă</span>
          </Eyebrow>
        </div>
        <MatchMockup />
      </div>
      <p className="landing-eyebrow mx-auto mt-10 max-w-6xl px-6 text-muted-foreground">Exemplu din demo · Profiluri fictive</p>
    </section>
  );
}
