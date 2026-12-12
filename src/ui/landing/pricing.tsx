import { CtaLink, Eyebrow, Heading, Logo, Section } from "./parts";

/** Plans and commission as decided in docs/PRODUCT.md (Free 3 briefs/month · Pro 99 lei/month, commission 10% → 7%). */
const PLANS = [
  { name: "Creatori și artiști", price: "0 lei", text: "Înscriere gratuită. Îți păstrezi prețul întreg.", points: ["Potriviri nelimitate", "Briefuri deschise", "Sfat de preț de la AI"], role: "creator", cta: "Intră ca creator", tone: "highlight" },
  { name: "Firmă · Start", price: "0 lei", text: "Ca să încerci platforma. Comision 10% pe colaborare.", points: ["3 briefuri pe lună", "Potriviri explicate", "Ofertă scrisă de AI"], role: "business", cta: "Începe gratuit", tone: "outline" },
  { name: "Firmă · Pro", price: "99 lei", per: " / lună", text: "Pentru firme și agenții care lucrează des cu creatori.", points: ["Briefuri nelimitate", "Comision 7%", "Idei de campanie și KPI"], role: "business", cta: "Alege Pro", tone: "primary", featured: true },
] as const;

export function Pricing() {
  return (
    <Section id="preturi" className="pb-24">
      <Heading eyebrow="Prețuri">Simplu. Plătești când colaborezi.</Heading>
      <ul className="mt-12 grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <li key={plan.name} className={`landing-reveal relative flex flex-col rounded-lg bg-card p-8 ${"featured" in plan ? "border-2 border-primary" : "border border-border"}`}>
            {"featured" in plan && <span className="landing-eyebrow absolute -top-3 left-8 rounded-full bg-primary px-3 py-1 text-primary-foreground">Recomandat</span>}
            <Eyebrow tone={plan.tone === "highlight" ? "highlight" : plan.tone === "primary" ? "primary" : "muted"}>{plan.name}</Eyebrow>
            <p className="landing-display mt-4">
              {plan.price}
              {"per" in plan && <span className="text-xl text-muted-foreground">{plan.per}</span>}
            </p>
            <p className="mt-2 text-base text-muted-foreground">{plan.text}</p>
            <ul className="mt-6 flex flex-1 flex-col gap-2 text-base">
              {plan.points.map((point) => (
                <li key={point}>✓ {point}</li>
              ))}
            </ul>
            <CtaLink role={plan.role} tone={plan.tone} className="mt-8 w-full">
              {plan.cta}
            </CtaLink>
          </li>
        ))}
      </ul>
      <Eyebrow tone="muted">
        <span className="mt-6 block">Prețuri orientative pentru prototip</span>
      </Eyebrow>
    </Section>
  );
}

const FAQ = [
  { q: "Cât costă?", a: "Pentru creatori și artiști e gratuit, iar prețul lor rămâne întreg. Firmele încep gratuit (3 briefuri pe lună) sau aleg Pro, 99 lei pe lună. La fiecare colaborare, firma plătește un comision peste prețul creatorului: 10%, sau 7% pe Pro." },
  { q: "Cum decide AI-ul cine se potrivește?", a: "Lista e ordonată de o formulă clară: întâi engagement-ul, apoi nișa, apoi orașul. AI-ul scrie motivele, oferta și sfatul de preț, dar nu schimbă ordinea pe ascuns." },
  { q: "Trebuie să am mulți urmăritori?", a: "Nu. Multe firme caută creatori mici, cu o comunitate implicată. Contează potrivirea, nu doar cifra." },
  { q: "Ce se întâmplă cu banii?", a: "Stau blocați până la livrare. Firma are o revizie inclusă, iar banii se eliberează la 7 zile după livrare, dacă nu are obiecții. În demo, plata e simulată." },
  { q: "Ce se întâmplă cu datele mele?", a: "Cerem doar ce e nevoie pentru potrivire, fără parole și fără date sensibile. Datele nu sunt vândute și le poți șterge oricând." },
  { q: "Sunt muzician sau DJ, e și pentru mine?", a: "Da. Artiștii găsesc firme pentru lansări, evenimente sau conținut sponsorizat." },
];

export function Faq() {
  return (
    <Section id="intrebari" className="max-w-3xl pb-24">
      <Heading eyebrow="Întrebări">Întrebări frecvente</Heading>
      <div className="mt-10 divide-y divide-border border-y border-border">
        {FAQ.map((item) => (
          <details key={item.q} className="py-5">
            <summary className="flex cursor-pointer items-center justify-between gap-4 text-xl font-semibold">
              {item.q}
              <span aria-hidden="true" className="landing-plus text-2xl text-primary-text">+</span>
            </summary>
            <p className="mt-3 text-base text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

export function FinalCta() {
  return (
    <section className="px-4 pb-16">
      <div className="landing-reveal mx-auto max-w-6xl rounded-lg bg-primary px-8 py-16 text-center text-primary-foreground md:py-24">
        <p className="landing-eyebrow">Gata de prima colaborare?</p>
        <h2 className="landing-display mt-4">
          Următoarea ta colaborare
          <br />
          începe aici.
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <CtaLink role="creator" tone="dark">Sunt creator / artist</CtaLink>
          <CtaLink role="business" tone="light">Sunt firmă</CtaLink>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-6 py-10 md:flex-row">
        <Logo />
        <div className="landing-eyebrow flex flex-col gap-1 text-muted-foreground md:text-right">
          <p>Construit la HackStage · 2026</p>
          <p>Potrivirile și ofertele sunt generate cu AI · Toate profilurile afișate sunt fictive</p>
        </div>
      </div>
    </footer>
  );
}
