import "../landing/landing.css";
import Link from "next/link";
import { Logo } from "../landing/parts";
import { LegalFooter } from "./legal-links";
import { LEGAL_UPDATED, type LegalDoc, type LegalItem } from "./types";

/** Shared layout for /termeni, /confidentialitate and /cookies, in the landing's look. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <div className="landing landing-grain flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-6 pt-8">
        <Link href="/" aria-label="Pagina principală">
          <Logo />
        </Link>
        <Link href="/" className="text-base text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Înapoi la pagina principală
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pt-16 pb-24">
        <p className="landing-eyebrow text-primary-text">Actualizat la {LEGAL_UPDATED}</p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight">{doc.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{doc.intro}</p>

        <aside className="mt-8 rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          Prototip construit la HackStage 2026. Plățile sunt simulate, iar profilurile afișate sunt fictive. Datele operatorului apar între paranteze
          drepte și se completează la lansare. Textul trebuie verificat de un avocat înainte de lansarea publică.
        </aside>

        <nav aria-label="Cuprins" className="mt-10">
          <p className="landing-eyebrow text-muted-foreground">Cuprins</p>
          <ol className="mt-3 flex flex-col gap-1 text-base">
            {doc.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-primary-text hover:underline">
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {doc.sections.map((section) => (
          <section key={section.id} id={section.id} className="mt-12 scroll-mt-8">
            <h2 className="text-xl font-semibold">{section.heading}</h2>
            {section.body?.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-base text-muted-foreground">
                {paragraph}
              </p>
            ))}
            {section.items && (
              <ul className="mt-4 flex list-disc flex-col gap-2 pl-6 text-base text-muted-foreground">
                {section.items.map((item) => (
                  <li key={typeof item === "string" ? item : item.href}>
                    <Item item={item} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </main>

      <LegalFooter />
    </div>
  );
}

function Item({ item }: { item: LegalItem }) {
  if (typeof item === "string") return item;
  return (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-primary-text underline underline-offset-4">
      {item.label}
    </a>
  );
}
