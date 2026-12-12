import Image from "next/image";
import Link from "next/link";
import { Logo } from "../landing/parts";
import { CONSUMER_LINKS, LEGAL_PAGES, SAL_PICTOGRAM } from "./types";

/** Legal and consumer-protection links, used by the landing footer and the legal pages. */
export function LegalLinks() {
  return (
    <nav aria-label="Informații legale" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
      {LEGAL_PAGES.map((page) => (
        <Link key={page.href} href={page.href} className="hover:text-foreground">
          {page.label}
        </Link>
      ))}
      {CONSUMER_LINKS.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
          {link.label}
        </a>
      ))}
    </nav>
  );
}

/** Footer of the legal pages: same notes as the landing footer, plus the legal links. */
export function LegalFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row">
          <Logo />
          <div className="landing-eyebrow flex flex-col gap-1 text-muted-foreground md:text-right">
            <p>Construit la HackStage · 2026</p>
            <p>Potrivirile și ofertele sunt generate cu AI · Toate profilurile afișate sunt fictive</p>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <LegalLinks />
          <SalPictogram />
        </div>
      </div>
    </footer>
  );
}

/** ANPC's SAL pictogram, linked to the national platform for consumer complaints. */
export function SalPictogram() {
  return (
    <a href={SAL_PICTOGRAM.href} target="_blank" rel="noopener noreferrer" className="shrink-0 self-start md:self-auto">
      <Image
        src={SAL_PICTOGRAM.src}
        width={SAL_PICTOGRAM.width}
        height={SAL_PICTOGRAM.height}
        alt="ANPC: soluționarea alternativă a litigiilor. Detalii"
        unoptimized
      />
    </a>
  );
}
