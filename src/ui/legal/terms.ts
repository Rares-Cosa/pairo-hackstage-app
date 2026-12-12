import { CONSUMER_LINKS, OPERATOR, SAL_PICTOGRAM, type LegalDoc } from "./types";

/** /termeni — terms of use. Money rules follow docs/PRODUCT.md ("Money (binding)"). */
export const TERMS: LegalDoc = {
  title: "Termeni și condiții",
  intro:
    "Acești termeni stabilesc regulile de folosire a platformei Collably, atât pentru creatori, artiști și videografi, cât și pentru firme și organizatori de evenimente. Prin crearea unui cont, confirmați că i-ați citit și că îi acceptați.",
  sections: [
    {
      id: "operator",
      heading: "1. Cine suntem",
      body: [
        `Platforma Collably este operată de ${OPERATOR.name}, ${OPERATOR.ids}, cu sediul în ${OPERATOR.address}.`,
        `Ne puteți scrie oricând la ${OPERATOR.email}.`,
      ],
    },
    {
      id: "serviciu",
      heading: "2. Ce face Collably",
      body: [
        "Collably pune în legătură firme și evenimente cu creatori, artiști și videografi pentru colaborări plătite. Platforma recomandă potriviri, ajută la scrierea ofertelor și ține banii până la livrare.",
        "Collably este un intermediar. Contractul de colaborare se încheie direct între firmă și creator, în momentul în care oferta este acceptată. Collably nu este angajatorul, agentul sau impresarul niciunei părți.",
      ],
    },
    {
      id: "cont",
      heading: "3. Contul dumneavoastră",
      items: [
        "Trebuie să aveți cel puțin 18 ani și capacitate deplină de exercițiu. O firmă este reprezentată de o persoană împuternicită să o angajeze.",
        "Un cont are un singur rol: creator, artist, videograf, firmă sau eveniment.",
        "Datele din profil (audiență, engagement, prețuri, datele firmei) trebuie să fie reale și actuale. Cifrele umflate artificial, de exemplu urmăritorii cumpărați, duc la suspendarea contului.",
        "Păstrați parola doar pentru dumneavoastră. Ne anunțați imediat dacă bănuiți că altcineva v-a folosit contul.",
      ],
    },
    {
      id: "ai",
      heading: "4. Potrivirile și inteligența artificială",
      body: [
        "Ordinea potrivirilor este dată de o formulă publică: întâi engagement-ul, apoi nișa, stilul, orașul, audiența, rating-ul și platforma. Inteligența artificială nu schimbă această ordine.",
        "Inteligența artificială extrage informațiile din brief, scrie motivele potrivirii, propunerile de ofertă și sfaturile de preț. Tot ce este generat de AI este marcat ca atare în aplicație.",
        "Textele generate de AI sunt sugestii. Pot conține erori, iar estimările (vizualizări, engagement, cost pe vânzare) nu sunt garanții de rezultat. Vă rugăm să le verificați înainte să trimiteți sau să acceptați o ofertă.",
      ],
    },
    {
      id: "oferte",
      heading: "5. Oferte și colaborări",
      items: [
        "O ofertă cuprinde prețul, ce se livrează, termenul, brief-ul atașat și drepturile de folosire a conținutului.",
        "Când creatorul acceptă oferta, între firmă și creator se încheie un contract cu exact aceste condiții.",
        "Fiecare colaborare include o revizie. Dacă părțile nu se înțeleg după revizie, oricare dintre ele poate deschide o dispută din aplicație.",
        "Folosirea conținutului în reclame plătite este permisă doar dacă oferta prevede expres acest drept.",
      ],
    },
    {
      id: "plati",
      heading: "6. Plăți, comision și eliberarea banilor",
      items: [
        "Firma plătește prețul creatorului plus comisionul Collably: 10% pe planul Start și 7% pe planul Pro. Comisionul apare pe un rând separat înainte de plată.",
        "Creatorul primește prețul întreg. Collably nu reține nimic din prețul creatorului.",
        `Plata se face prin ${OPERATOR.payments}. Collably nu stochează datele cardului.`,
        "Banii rămân blocați până la livrare. Se eliberează când firma confirmă livrarea sau automat la 7 zile după livrare, dacă firma nu a cerut revizia sau nu a deschis o dispută.",
        "După plată, colaborarea nu mai poate fi anulată unilateral. Neînțelegerile se rezolvă prin revizie sau dispută.",
        "În prototipul prezentat la HackStage 2026, plățile sunt simulate și nu se mută bani reali.",
      ],
    },
    {
      id: "abonamente",
      heading: "7. Planuri pentru firme",
      items: [
        "Start: gratuit, cu 3 briefuri pe lună și comision 10%.",
        "Pro: 99 lei pe lună, cu briefuri nelimitate și comision 7%. [De precizat la lansare dacă prețul include TVA.]",
        "Abonamentul Pro se reînnoiește lunar și poate fi oprit oricând. Oprirea are efect la sfârșitul lunii plătite.",
        "Dacă sunteți consumator, aveți dreptul să vă retrageți în 14 zile de la încheierea contractului la distanță, conform OUG nr. 34/2014. Dacă cereți începerea serviciului în acest termen, plătiți proporțional cu perioada folosită.",
      ],
    },
    {
      id: "creatori",
      heading: "8. Obligațiile creatorilor, artiștilor și videografilor",
      items: [
        "Livrați ce ați promis în ofertă, la termenul stabilit.",
        "Marcați clar conținutul plătit ca publicitate, conform legislației privind publicitatea și regulilor fiecărei rețele sociale (de exemplu, eticheta „colaborare plătită”).",
        "Folosiți doar muzică, imagini și alte materiale pentru care aveți drepturi.",
        "Declarați veniturile din colaborări conform legislației fiscale aplicabile.",
      ],
    },
    {
      id: "firme",
      heading: "9. Obligațiile firmelor și ale organizatorilor",
      items: [
        "Descrieți corect produsul, serviciul sau evenimentul în brief.",
        "Nu cereți promovarea de produse sau servicii interzise ori conținut înșelător.",
        "Plătiți colaborările acceptate și folosiți conținutul doar în limitele drepturilor prevăzute în ofertă.",
      ],
    },
    {
      id: "continut",
      heading: "10. Drepturile asupra conținutului",
      body: [
        "Creatorul păstrează drepturile de autor asupra conținutului său. Firma primește dreptul de folosire stabilit în ofertă (canale, durată, folosire în reclame).",
        "Prin publicarea profilului, ne permiteți să afișăm informațiile din profil altor utilizatori, doar pentru potriviri și colaborări. Numele Collably, logo-ul și designul aplicației ne aparțin.",
      ],
    },
    {
      id: "interzis",
      heading: "11. Ce nu este permis",
      items: [
        "Conturi false sau folosirea identității altei persoane.",
        "Conținut ilegal, discriminatoriu, hărțuire sau fraudă.",
        "Încercări de a manipula inteligența artificială a platformei prin instrucțiuni ascunse în brief-uri, profiluri sau mesaje.",
        "Colectarea automată a datelor altor utilizatori sau încercări de a ocoli securitatea platformei.",
      ],
    },
    {
      id: "raportare",
      heading: "12. Raportarea conținutului ilegal",
      body: [
        `Orice persoană poate raporta un profil, un brief sau un mesaj pe care îl consideră ilegal, scriind la ${OPERATOR.email}. Vă rugăm să includeți linkul sau descrierea exactă, motivul și datele dumneavoastră de contact.`,
        "Analizăm fiecare raportare, informăm persoana afectată despre decizie și motivele ei și îi oferim posibilitatea de a o contesta, conform Regulamentului (UE) 2022/2065 privind serviciile digitale. Aceeași adresă este punctul unic de contact pentru autorități și utilizatori.",
      ],
    },
    {
      id: "suspendare",
      heading: "13. Suspendarea și închiderea contului",
      body: [
        "Puteți închide contul oricând din aplicație sau printr-un e-mail. Colaborările deja plătite se finalizează înainte de închidere.",
        "Putem suspenda sau închide un cont care încalcă acești termeni. Vă anunțăm motivul, cu excepția cazurilor în care legea ne interzice acest lucru.",
      ],
    },
    {
      id: "raspundere",
      heading: "14. Răspundere",
      body: [
        "Facem tot posibilul ca platforma să funcționeze corect și fără întreruperi, dar nu putem garanta acest lucru în orice moment.",
        "Nu răspundem pentru calitatea colaborărilor, pentru conținutul publicat de utilizatori sau pentru rezultatele campaniilor. Răspunderea fiecărei părți față de cealaltă decurge din contractul de colaborare.",
        "Nimic din acești termeni nu limitează răspunderea care, potrivit legii, nu poate fi limitată, inclusiv drepturile consumatorilor.",
      ],
    },
    {
      id: "litigii",
      heading: "15. Reclamații și litigii",
      body: [
        `Ne puteți trimite orice reclamație la ${OPERATOR.email}. Răspundem în cel mult 30 de zile.`,
        "Consumatorii se pot adresa și Autorității Naționale pentru Protecția Consumatorilor sau pot folosi soluționarea alternativă a litigiilor (SAL), inclusiv prin platforma de reclamații SAL a ANPC.",
        "Acești termeni sunt guvernați de legea română. Litigiile care nu se rezolvă pe cale amiabilă se soluționează de instanțele competente din România.",
      ],
      items: [...CONSUMER_LINKS, { label: "Platforma de reclamații SAL", href: SAL_PICTOGRAM.href }],
    },
    {
      id: "modificari",
      heading: "16. Modificarea termenilor",
      body: [
        "Vă anunțăm prin e-mail și în aplicație cu cel puțin 15 zile înainte ca o modificare importantă să intre în vigoare. Dacă nu sunteți de acord, puteți închide contul înainte de acea dată.",
      ],
    },
  ],
};
