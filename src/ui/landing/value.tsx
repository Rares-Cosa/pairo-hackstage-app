import { AdVersus } from "../swipe/ad-versus";
import { formatPercent } from "../format";
import { creatorRowById } from "../swipe/logic";
import { Portrait } from "../swipe/portrait";
import { CtaLink, Eyebrow, Heading, Section } from "./parts";

/** The demo creator shown in the comparison (FICTIONAL), in her own industry. */
const EXAMPLE = { creatorId: "cr-02", niche: "sneakers-streetwear" } as const;

/** Sourced (docs/MARKET.md) or product facts only; the comparison below is labelled as demo data. */
const VALUE = [
  { value: "6,65%", title: "Comunități mici, mai aproape", text: "din urmăritori văd postarea unui creator cu 1.000–5.000 de urmăritori. La 50.000–100.000, doar 4,50%.", source: "Socialinsider" },
  { value: "30 zile", title: "Interacțiuni reale", text: "Comentarii, salvări, distribuiri și vânzări, măsurate pe fiecare colaborare la 24 de ore, 7 și 30 de zile. Nu doar afișări." },
  { value: "1 cod", title: "Cost pe client, nu pe afișare", text: "Fiecare colaborare are codul ei de reducere. Vezi exact cât te-a costat o vânzare." },
];

const INSTANT = [
  "Creatorii potriviți pentru brief-ul tău, cu engagement și preț în lei.",
  "Pentru fiecare, comparația cu o reclamă la același buget.",
  "Oferta scrisă, cu banii blocați până primești clipul.",
];

/** "/" — why a small community beats an ad on what matters, and what you get the moment you sign in. */
export function Value() {
  const example = creatorRowById(EXAMPLE.creatorId);
  return (
    <Section id="valoare" className="py-24">
      <Heading eyebrow="Valoarea, nu vizualizările">Plătești pentru oameni care reacționează, nu pentru afișări.</Heading>
      <p className="landing-reveal mt-6 max-w-2xl text-xl text-muted-foreground">
        O reclamă îți aduce afișări. Un creator cu o comunitate mică îți aduce oameni care îl ascultă, comentează și cumpără. Pairo îți arată diferența în lei, înainte să plătești.
      </p>
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <ul className="flex flex-col gap-4">
          {VALUE.map((item) => (
            <li key={item.title} className="landing-reveal rounded-lg border border-border bg-card p-6">
              <p className="font-mono text-2xl font-bold text-primary-text tabular-nums">{item.value}</p>
              <h3 className="mt-2 text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-base text-muted-foreground">{item.text}</p>
              {item.source && <p className="landing-eyebrow mt-3 text-muted-foreground">Sursa: {item.source}</p>}
            </li>
          ))}
        </ul>
        <div className="landing-reveal flex flex-col gap-4 rounded-lg border border-border bg-card p-6">
          <Eyebrow tone="highlight">Exemplu din demo · date fictive</Eyebrow>
          {example && (
            <>
              <div className="flex items-center gap-4">
                <Portrait id={example.id} name={example.name} className="size-16 shrink-0 rounded-full" textClass="text-lg" />
                <div className="flex flex-col">
                  <p className="text-xl font-bold">{example.name}</p>
                  <p className="text-base text-muted-foreground">
                    {example.city} · {example.followers.toLocaleString("ro-RO")} urmăritori · {formatPercent(example.engagementRate)} engagement
                  </p>
                </div>
              </div>
              <AdVersus row={example} niche={EXAMPLE.niche} />
            </>
          )}
          <p className="text-base text-muted-foreground">Clipul rămâne al tău: îl poți promova apoi cu reclamă, la costul unei reclame.</p>
        </div>
      </div>
      <div className="landing-reveal mt-12 rounded-lg border border-border bg-card p-8">
        <h3 className="text-xl font-bold">Ce primești pe loc, după ce intri</h3>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {INSTANT.map((text, index) => (
            <li key={text} className="flex gap-4">
              <span className="font-mono text-2xl font-bold text-highlight tabular-nums">0{index + 1}</span>
              <span className="text-base">{text}</span>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-4">
          <CtaLink role="business" tone="primary">Vezi creatorii potriviți</CtaLink>
          <CtaLink role="creator" tone="outline">Sunt creator</CtaLink>
        </div>
      </div>
    </Section>
  );
}
