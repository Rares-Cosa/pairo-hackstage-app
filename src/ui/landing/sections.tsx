import Image from "next/image";
import type { CSSProperties } from "react";
import { LINE_UP } from "./demo-match";
import { Eyebrow, Heading, LogoMark, Section } from "./parts";

const NICHES = ["Muzică", "Modă", "Sneakers", "Gaming", "Viață locală", "Frumusețe", "Mâncare", "TikTok", "Instagram", "YouTube", "Lansări", "Evenimente"];

export function NicheStrip() {
  return (
    <div className="overflow-hidden border-y border-border bg-card py-5">
      <div className="landing-marquee">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-6 pr-6 text-xl font-bold md:text-2xl">
            {NICHES.map((niche) => (
              <li key={niche} className="flex items-center gap-6 whitespace-nowrap">
                {niche}
                <LogoMark className="h-4 w-6" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Stock clips from Pexels (free licence), cut to 6 s and served locally; one per line-up card. Illustrative only. */
const LINE_UP_CLIPS = ["/landing/lineup/clip-1", "/landing/lineup/clip-2", "/landing/lineup/clip-3", "/landing/lineup/clip-4"];

/** Sourced figures only (docs/MARKET.md). */
const PROBLEM = [
  { value: "76%", text: "din postările sponsorizate pe Instagram în România vin de la creatori sub 50.000 de urmăritori." },
  { value: "324.760", text: "de conturi de influenceri în România, pe Instagram și TikTok. Nimeni nu le poate căuta de mână." },
  { value: "3×", text: "engagement mai mare la creatori (1,71%) decât la conturile firmelor (0,57%)." },
];

export function Problem() {
  return (
    <Section className="py-24">
      <Heading eyebrow="Problema">Colaborările bune se pierd în DM-uri.</Heading>
      <div className="landing-reveal mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
        {PROBLEM.map((item, index) => (
          <div key={item.value} className="bg-background p-8">
            <p className={`landing-display ${index === 0 ? "text-primary-text" : ""}`}>{item.value}</p>
            <p className="mt-3 text-base text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </div>
      <p className="landing-eyebrow mt-4 text-muted-foreground">Sursa: MOCAPP + HypeAuditor, 2026</p>
    </Section>
  );
}

const STEPS = [
  { title: "Scrii brief-ul", text: "Liber, cu cuvintele tale. AI-ul scoate nișa, livrabilul, bugetul, orașul și platformele.", sample: "„Cafenea nouă în Cluj, 2 clipuri TikTok, 1.500 lei”" },
  { title: "Potriviri pe loc", text: "Întâi engagement-ul, apoi nișa, apoi orașul. Cei peste buget apar marcați, nu ascunși.", sample: "Mâncare · Cluj · Peste buget" },
  { title: "Oferta, gata scrisă", text: "Livrabil, preț în lei, termen și drepturi de folosire. AI-ul o scrie, tu o aprobi.", sample: "Oferta #1 · trimisă" },
  { title: "Plată protejată", text: "Banii stau blocați până la livrare, apoi se eliberează. Comisionul e la vedere.", sample: "Plătit → Blocat → Livrat → Eliberat" },
];

export function Steps() {
  return (
    <Section id="cum" className="pb-24">
      <Heading eyebrow="Cum funcționează">Patru pași. Zero ghicit.</Heading>
      <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="landing-reveal flex flex-col rounded-lg border border-border bg-card p-6">
            <Eyebrow tone="muted">Pasul 0{index + 1}</Eyebrow>
            <h3 className="mt-3 text-xl font-bold">{step.title}</h3>
            <p className="mt-3 text-base text-muted-foreground">{step.text}</p>
            <p className="mt-auto pt-6">
              <span className="block rounded-md bg-background px-4 py-3 text-xs text-muted-foreground">{step.sample}</span>
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function LineUp() {
  return (
    <div className="border-t border-border py-24">
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Heading eyebrow="Brief-ul demo · lansarea de iarnă">Line-up-ul tău de colaborări</Heading>
          <Eyebrow tone="muted">Profiluri demo · fictive · video ilustrativ: Pexels</Eyebrow>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {LINE_UP.map((profile, index) => {
            const clip = LINE_UP_CLIPS[index % LINE_UP_CLIPS.length];
            return (
              <li
                key={profile.id}
                className="landing-reveal landing-glow-card group aspect-[3/4] rounded-lg"
                style={{ "--glow": index % 2 ? "var(--primary)" : "var(--highlight)", "--glow-delay": `${-index}s` } as CSSProperties}
              >
                <div className="absolute inset-0 overflow-hidden rounded-lg border border-border bg-card">
                  <Image src={`${clip}.jpg`} alt="" fill sizes="(min-width: 1024px) 18rem, 50vw" className="object-cover" />
                  <video
                    className="landing-lineup-video absolute inset-0 size-full object-cover transition-transform duration-400 group-hover:scale-105"
                    src={`${clip}.mp4`}
                    poster={`${clip}.jpg`}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                  />
                  <div className="landing-lineup-shade absolute inset-0" />
                  <span className="landing-lineup-text absolute top-4 right-4 text-2xl font-bold">{profile.score}%</span>
                  <div className="landing-lineup-text absolute inset-x-0 bottom-0 p-5">
                    <p className="text-xl font-bold">{profile.name}</p>
                    <p className="landing-eyebrow mt-1 text-foreground/70">{profile.detail}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}

const MODULES = [
  { code: "M1", title: "Idei de campanie", text: "Pe fiecare potrivire, un buton îți arată 3 campanii pentru acel creator.", points: ["tip, concept, format, platformă", "de ce se potrivește", "cost în lei, KPI din formulă"] },
  { code: "M2", title: "Videografi", text: "Uneori ai nevoie de conținut, nu de audiență.", points: ["oraș și rază de deplasare", "specialitate, portofoliu, termen", "scor propriu: locație, preț"] },
  { code: "M3", title: "Analiza firmei cu AI", text: "Din recenzii și prezența online, un raport care hrănește potrivirea.", points: ["puncte tari și slabe", "prezență online 0–100", "persona clientului"] },
  { code: "M4", title: "Negociere AI ↔ AI", text: "Agentul firmei și al creatorului schimbă 3 mesaje în câteva secunde, nu în 3 zile.", points: ["reguli pe nișă", "prețul doar în limitele stăpânului", "la final, omul aprobă"] },
  { code: "M5", title: "KPI pe colaborare", text: "Rezultate la 24 de ore, 7 zile și 30 de zile.", points: ["cost pe vânzare, cu cod de reducere", "cost pe interacțiune", "conținutul rămâne al firmei"] },
  { code: "M6", title: "Potrivire de stil", text: "ADN-ul firmei lângă ADN-ul conținutului.", points: ["paletă, ton, mesaje", "procentul de stil pe card", "verificare înainte de postare"] },
];

export function Modules() {
  return (
    <div id="module" className="scroll-mt-24 border-t border-border py-24">
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Heading eyebrow="Modulele">Mai mult decât o listă de creatori.</Heading>
            <p className="mt-6 max-w-xl text-xl text-muted-foreground">Șase module construite în jurul potrivirii. AI-ul propune, omul decide. Niciun agent nu mută bani.</p>
          </div>
          <Image src="/landing/mark-3d.png" alt="" width={1023} height={738} sizes="(min-width: 1024px) 28rem, 90vw" className="landing-mark-3d landing-reveal mx-auto w-full max-w-md" />
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module, index) => {
            const dot = index % 2 ? "bg-primary-text" : "bg-highlight";
            return (
              <li key={module.code} className="landing-reveal flex flex-col rounded-lg border border-border bg-card p-6">
                <Eyebrow tone={index % 2 ? "primary" : "highlight"}>{module.code}</Eyebrow>
                <h3 className="mt-3 text-xl font-bold">{module.title}</h3>
                <p className="mt-3 text-base text-muted-foreground">{module.text}</p>
                <ul className="mt-4 flex flex-col gap-2 text-base">
                  {module.points.map((point) => (
                    <li key={point} className="flex items-center gap-3">
                      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${dot}`} />
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
