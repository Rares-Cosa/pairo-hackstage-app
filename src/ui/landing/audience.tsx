import Image from "next/image";
import Link from "next/link";
import { Icon } from "../icons";
import { Eyebrow, Heading, Section } from "./parts";

/** One card per role, with its Blender render; each opens the login with that role picked. */
const ROLES = [
  {
    role: "creator",
    image: "/roles/creator.png",
    title: "Creator sau artist",
    text: "Influencer, muzician, DJ sau trupă. Firmele vin la tine, cu oferta scrisă și prețul tău întreg.",
    points: ["Potriviri după audiența reală, nu doar după urmăritori", "Sfat de preț în lei, cu explicație", "Comisionul îl plătește firma"],
    tone: "highlight",
  },
  {
    role: "business",
    image: "/roles/business.png",
    title: "Firmă",
    text: "Scrii brief-ul liber și primești o listă scurtă, ordonată, cu motivul fiecărei potriviri.",
    points: ["Idei de campanie gata de trimis", "Negociere AI ↔ AI, tu aprobi", "Plătești în aplicație, banii pleacă la livrare"],
    tone: "primary",
  },
  {
    role: "videographer",
    image: "/roles/videographer.png",
    title: "Videograf",
    text: "Firmele care au nevoie de conținut, nu de audiență, te găsesc după oraș și specialitate.",
    points: ["Oraș și rază de deplasare", "Prețuri pe clip, jumătate de zi, zi", "Termen de livrare la vedere"],
    tone: "primary",
  },
] as const;

export function Roles() {
  return (
    <Section id="roluri" className="py-24">
      <Heading eyebrow="Pentru cine">Alege cum intri.</Heading>
      <ul className="mt-12 grid gap-6 md:grid-cols-3">
        {ROLES.map((item) => {
          const edge = item.tone === "highlight" ? "border-highlight/40 hover:border-highlight" : "border-primary/40 hover:border-primary";
          const dot = item.tone === "highlight" ? "bg-highlight" : "bg-primary-text";
          return (
            <li key={item.role} className="landing-reveal">
              <Link href={`/intra?rol=${item.role}`} className={`landing-role landing-press flex h-full flex-col rounded-lg border bg-card p-6 ${edge}`}>
                <Image src={item.image} alt="" width={480} height={480} sizes="10rem" className="size-40 self-center object-contain" />
                <h3 className="mt-4 text-2xl font-bold">{item.title}</h3>
                <p className="mt-3 text-base text-muted-foreground">{item.text}</p>
                <ul className="mt-4 flex flex-1 flex-col gap-2 text-base">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span aria-hidden="true" className={`mt-2 size-2 shrink-0 rounded-full ${dot}`} />
                      {point}
                    </li>
                  ))}
                </ul>
                <span className="mt-6 inline-flex items-center gap-2 text-base font-bold">
                  Intră ca {item.title.toLowerCase()} <Icon name="arrow-right" size={20} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

const PAYMENT_STEPS = [
  { title: "Plătit", text: "Firma plătește oferta." },
  { title: "Bani blocați", text: "Stau în siguranță până la livrare." },
  { title: "Livrat", text: "Creatorul livrează conținutul." },
  { title: "Eliberat", text: "Creatorul primește banii." },
];

/** Worked example of the commission rule in docs/PRODUCT.md: 10% paid by the business on top of the price. */
const EXAMPLE = [
  { label: "Prețul creatorului", value: "1.000 lei" },
  { label: "Comision 10% · plătit de firmă", value: "100 lei" },
  { label: "Creatorul primește", value: "1.000 lei", strong: true },
];

export function Payment() {
  return (
    <Section id="plata" className="pb-24">
      <Heading eyebrow="Plata · simulată în demo">Banii se mișcă doar când se livrează.</Heading>
      <p className="landing-reveal mt-6 max-w-2xl text-xl text-muted-foreground">O revizie inclusă. Banii se eliberează la 7 zile după livrare, dacă firma nu are obiecții.</p>
      <ol className="landing-reveal mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-4">
        {PAYMENT_STEPS.map((step, index) => (
          <li key={step.title} className="bg-background p-6">
            <Eyebrow tone="muted">0{index + 1}</Eyebrow>
            <p className={`mt-3 text-2xl font-bold ${index === PAYMENT_STEPS.length - 1 ? "text-highlight" : ""}`}>{step.title}</p>
            <p className="mt-2 text-base text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {EXAMPLE.map((item) => (
          <div key={item.label} className={`landing-reveal rounded-lg bg-card p-6 ${item.strong ? "border-2 border-highlight" : "border border-border"}`}>
            <Eyebrow tone={item.strong ? "highlight" : "muted"}>{item.label}</Eyebrow>
            <p className="landing-display mt-3">{item.value}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

const TRUST = [
  { title: "AI care se explică", text: "Fiecare potrivire vine cu motivele concrete. Vezi exact de ce." },
  { title: "AI-ul nu mută bani", text: "Propune, iar omul aprobă. Nimic nu se trimite fără acordul tău." },
  { title: "Date minime", text: "Răspunzi din clicuri. Nu cerem parole sau date sensibile." },
  { title: "Transparent cu AI", text: "Tot ce e generat de AI e marcat clar ca atare." },
];

export function Trust() {
  return (
    <Section className="pb-24">
      <Heading eyebrow="Încredere">Fără cutii negre.</Heading>
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST.map((item, index) => (
          <li key={item.title} className="landing-reveal rounded-lg border border-border p-6">
            <p className="text-2xl font-bold text-primary-text">0{index + 1}</p>
            <h3 className="mt-3 text-xl font-bold">{item.title}</h3>
            <p className="mt-2 text-base text-muted-foreground">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
