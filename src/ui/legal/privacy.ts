import { OPERATOR, type LegalDoc } from "./types";

/** /confidentialitate — privacy notice under GDPR art. 13–14. Data lists follow the onboarding and contract/ shapes. */
export const PRIVACY: LegalDoc = {
  title: "Politica de confidențialitate",
  intro:
    "Aici explicăm ce date personale prelucrăm când folosiți Collably, de ce le prelucrăm, cât timp le păstrăm și ce drepturi aveți. Prelucrăm doar datele de care avem nevoie pentru potriviri și colaborări. Nu vindem date personale.",
  sections: [
    {
      id: "operator",
      heading: "1. Operatorul datelor",
      body: [
        `Operatorul datelor este ${OPERATOR.name}, ${OPERATOR.ids}, cu sediul în ${OPERATOR.address}. Pentru orice întrebare despre datele dumneavoastră ne puteți scrie la ${OPERATOR.email}.`,
      ],
    },
    {
      id: "date",
      heading: "2. Ce date prelucrăm",
      items: [
        "Datele contului: adresa de e-mail, rolul ales și parola, pe care o păstrăm doar sub formă criptată (hash).",
        "Profilul de creator, artist sau videograf: numele de profil, orașul, platformele, numărul de urmăritori, engagement-ul, tipurile de conținut, prețurile și profilul de stil (culori, formate, mesaje).",
        "Profilul de firmă sau eveniment: denumirea, industria, obiectivele, bugetul, orașul și publicul țintă.",
        "Activitatea în platformă: brief-urile, ofertele, mesajele dintre părți, livrările, recenziile și statisticile colaborărilor (de exemplu vânzările cu un cod de reducere).",
        `Datele de plată: sumele și starea plăților. Datele cardului sunt prelucrate exclusiv de ${OPERATOR.payments}; noi nu le vedem și nu le stocăm.`,
        "Date tehnice: cookie-ul de sesiune, adresa IP, tipul browserului și data accesărilor, păstrate în jurnalele de securitate.",
      ],
    },
    {
      id: "scop",
      heading: "3. De ce le prelucrăm și pe ce temei",
      items: [
        "Ca să vă creăm contul, să calculăm potrivirile, să transmitem ofertele și să gestionăm plățile: executarea contractului cu dumneavoastră (art. 6 alin. 1 lit. b GDPR).",
        "Ca să emitem facturi și să păstrăm evidențele contabile: obligația legală (art. 6 alin. 1 lit. c GDPR).",
        "Ca să protejăm platforma de fraudă și abuz și să îmbunătățim calitatea potrivirilor: interesul nostru legitim (art. 6 alin. 1 lit. f GDPR).",
        "Ca să vă trimitem noutăți sau oferte comerciale: doar cu acordul dumneavoastră (art. 6 alin. 1 lit. a GDPR), pe care îl puteți retrage oricând. În prezent nu trimitem astfel de mesaje.",
      ],
    },
    {
      id: "ai",
      heading: "4. Inteligența artificială și potrivirile automate",
      body: [
        "Textul pe care îl scrieți (brief-ul, descrierea profilului) este trimis furnizorului nostru de inteligență artificială, Anthropic (modelul Claude), ca să extragem informațiile din brief și să scriem motivele potrivirilor, ofertele și sfaturile de preț. Textul este trimis ca date, separat de instrucțiunile sistemului.",
        "Am ales un furnizor ale cărui condiții comerciale nu prevăd folosirea datelor trimise prin API pentru antrenarea modelelor.",
        "Ordinea potrivirilor este calculată automat, după o formulă publică. Această ordonare nu produce efecte juridice asupra dumneavoastră: decizia de a colabora o iau întotdeauna oamenii. Puteți cere oricând explicații despre o potrivire.",
      ],
    },
    {
      id: "destinatari",
      heading: "5. Cui dezvăluim datele",
      items: [
        "Altor utilizatori: firmele și creatorii văd datele de profil necesare potrivirii (numele de profil, orașul, platformele, audiența, prețul orientativ și stilul), iar părțile unei colaborări văd oferta și mesajele lor.",
        `Furnizorilor care lucrează pentru noi, pe bază de contract: găzduirea (${OPERATOR.hosting}), inteligența artificială (Anthropic), plățile (${OPERATOR.payments}) și e-mailul tranzacțional (${OPERATOR.emailProvider}).`,
        "Autorităților, doar atunci când legea ne obligă.",
      ],
    },
    {
      id: "transfer",
      heading: "6. Transferuri în afara Spațiului Economic European",
      body: [
        "Unii furnizori, cum este Anthropic, prelucrează date în Statele Unite. Aceste transferuri se fac pe baza clauzelor contractuale standard aprobate de Comisia Europeană sau a altui mecanism prevăzut de capitolul V din GDPR. Ne puteți cere o copie a garanțiilor aplicate.",
      ],
    },
    {
      id: "pastrare",
      heading: "7. Cât timp păstrăm datele",
      items: [
        "Datele contului și ale profilului: cât timp contul este activ. După închiderea contului le ștergem în cel mult 30 de zile.",
        "Facturile și evidențele plăților: pe durata prevăzută de legislația contabilă și fiscală.",
        "Ofertele, mesajele și recenziile unei colaborări: până la 3 ani de la încheierea ei, pentru eventuale dispute.",
        "Jurnalele de securitate: cel mult 90 de zile.",
      ],
    },
    {
      id: "drepturi",
      heading: "8. Drepturile dumneavoastră",
      body: [
        `Aveți dreptul să cereți acces la date, rectificarea sau ștergerea lor, restricționarea prelucrării, portabilitatea datelor și să vă opuneți prelucrării bazate pe interesul legitim. Puteți retrage oricând un acord dat. Scrieți-ne la ${OPERATOR.email}; răspundem în cel mult o lună.`,
        "Aveți și dreptul să depuneți o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP).",
      ],
      items: [{ label: "ANSPDCP · dataprotection.ro", href: "https://www.dataprotection.ro" }],
    },
    {
      id: "securitate",
      heading: "9. Cum protejăm datele",
      items: [
        "Parolele sunt păstrate doar criptat (hash), niciodată în clar.",
        "Sesiunea folosește un cookie care nu poate fi citit de scripturi (HttpOnly), iar pe server păstrăm doar amprenta lui.",
        "Conexiunea cu platforma este criptată (HTTPS), iar accesul la date este limitat la persoanele care au nevoie de el.",
      ],
    },
    {
      id: "minori",
      heading: "10. Minori",
      body: ["Collably nu este destinată persoanelor sub 18 ani. Dacă aflăm că un cont aparține unui minor, îl închidem și ștergem datele."],
    },
    {
      id: "modificari",
      heading: "11. Modificări",
      body: ["Când schimbăm această politică, actualizăm data de mai sus. Despre schimbările importante vă anunțăm prin e-mail și în aplicație."],
    },
  ],
};
