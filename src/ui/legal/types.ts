/** Shape of a legal document page (terms, privacy, cookies). Plain data, rendered by legal-page.tsx. */

export type LegalLink = { label: string; href: string };

export type LegalItem = string | LegalLink;

export type LegalSection = {
  id: string;
  heading: string;
  body?: string[];
  items?: LegalItem[];
};

export type LegalDoc = {
  title: string;
  intro: string;
  sections: LegalSection[];
};

/**
 * Operator details required by Legea 365/2002 (art. 5). The hackathon forbids real companies, so they stay
 * as visible placeholders until launch.
 */
export const OPERATOR = {
  name: "[denumirea societății, de completat la lansare]",
  ids: "[CUI și numărul de înregistrare la Registrul Comerțului]",
  address: "[sediul social]",
  email: "[adresa de e-mail pentru contact și date personale]",
  hosting: "[furnizorul de găzduire]",
  payments: "[procesatorul de plăți autorizat]",
  emailProvider: "[furnizorul de e-mail tranzacțional]",
} as const;

export const LEGAL_UPDATED = "12 decembrie 2026";

export const LEGAL_PAGES: LegalLink[] = [
  { label: "Termeni și condiții", href: "/termeni" },
  { label: "Confidențialitate", href: "/confidentialitate" },
  { label: "Cookie-uri", href: "/cookies" },
];

/** Consumer-protection links shown in every footer (ANPC and its alternative dispute resolution page). */
export const CONSUMER_LINKS: LegalLink[] = [
  { label: "ANPC", href: "https://anpc.ro" },
  { label: "Soluționarea alternativă a litigiilor (SAL)", href: "https://anpc.ro/sal" },
];

/**
 * Official SAL pictogram, downloaded from anpc.ro/sal and served locally (the demo must work offline).
 * Ordinul ANPC 449/2022, as amended by Ordinul 270/2026: shown on the site and linked to the national SAL platform.
 * The SOL pictogram is no longer used: Ordinul 270/2026 removed the references to the EU SOL platform.
 */
export const SAL_PICTOGRAM = { src: "/legal/anpc-sal.png", width: 201, height: 50, href: "https://reclamatiisal.anpc.ro/" } as const;
