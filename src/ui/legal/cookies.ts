import type { LegalDoc } from "./types";

/** /cookies — cookie and browser storage notice. Names match src/api/accounts/auth.ts and the sessionStorage keys in src/ui. */
export const COOKIES: LegalDoc = {
  title: "Politica de cookie-uri",
  intro:
    "Collably folosește doar ce este strict necesar ca aplicația să funcționeze. Nu folosim cookie-uri de analiză, de publicitate sau ale altor companii. De aceea nu vă cerem acordul printr-un banner, conform art. 4 alin. (5) din Legea nr. 506/2004.",
  sections: [
    {
      id: "ce-sunt",
      heading: "1. Ce sunt cookie-urile",
      body: [
        "Cookie-urile sunt fișiere mici pe care un site le salvează în browser, ca să vă recunoască între pagini. Pe lângă ele, aplicația păstrează câteva informații temporare în memoria de sesiune a browserului (sessionStorage), care dispar când închideți fila.",
      ],
    },
    {
      id: "lista",
      heading: "2. Ce folosim",
      items: [
        "scoupl_session (cookie, strict necesar): vă păstrează autentificat. Expiră după 7 zile sau la deconectare. Nu poate fi citit de scripturi și se trimite doar către Collably.",
        "collably-onboarding (sessionStorage): păstrează răspunsurile din chestionar dacă reîncărcați pagina. Se șterge la finalul chestionarului sau când închideți fila.",
        "collably-agent-rules (sessionStorage): păstrează regulile alese în centrul de comandă până închideți fila.",
        "collably-mock-v4 (sessionStorage, doar în modul demo): păstrează datele fictive ale demo-ului dacă reîncărcați pagina.",
        "collably-swipe-v2 (sessionStorage, doar în modul demo): păstrează cererile de colaborare și alegerile „Interesat / Nu” din demo până închideți fila.",
      ],
    },
    {
      id: "control",
      heading: "3. Cum le controlați",
      body: [
        "Puteți șterge sau bloca cookie-urile din setările browserului. Dacă blocați cookie-ul de sesiune, nu vă veți putea autentifica.",
      ],
    },
    {
      id: "schimbari",
      heading: "4. Dacă adăugăm alte cookie-uri",
      body: [
        "Dacă vom folosi vreodată cookie-uri de analiză sau de publicitate, vă vom cere mai întâi acordul și vom actualiza această pagină.",
      ],
    },
  ],
};
