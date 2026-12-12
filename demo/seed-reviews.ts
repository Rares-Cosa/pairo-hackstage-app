/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 * One review per past collaboration (demo/seed-swipe.ts → PAST_COLLABS), left after it ended:
 * `aboutCreator` by the business, `aboutBusiness` by the creator (only where the business is a seeded profile).
 * Stars follow the results (a collaboration that lost money gets 3 stars and says why). pc-01 = of-01 and
 * pc-19 = of-02 reuse the texts of demo/seed-collab.ts → REVIEWS, so both views say the same thing.
 * Ratings (demo/seed.ts → CREATOR_RATINGS) are computed from here, so a count never exceeds the collaborations.
 */
import { PAST_COLLABS } from "./seed-swipe";

type Stars = 1 | 2 | 3 | 4 | 5;
export type CollabReview = { aboutCreator: [Stars, string]; aboutBusiness?: [Stars, string] };

export const COLLAB_REVIEWS: Record<string, CollabReview> = {
  "pc-01": {
    aboutCreator: [5, "A filmat exact ce am cerut, a livrat cu o zi înainte, iar codul a adus clienți noi în magazin."],
    aboutBusiness: [5, "Brief clar, plată sigură și oameni care știu ce vând."],
  },
  "pc-02": { aboutCreator: [4, "Postare îngrijită, cu poze bune de produs. Am fi vrut și un clip scurt."] },
  "pc-03": {
    aboutCreator: [5, "Reelul a prins la studenți: săptămâna următoare am avut coadă la cafeaua cu codul."],
    aboutBusiness: [5, "Ne-au lăsat să filmăm în timpul programului și au pregătit tot ce trebuia."],
  },
  "pc-04": { aboutCreator: [5, "Ritm bun, muzică potrivită, haine purtate natural. Comenzile au venit din tot orașul."] },
  "pc-05": { aboutCreator: [4, "Clipuri UGC curate, livrate la timp. Unul a trebuit refăcut pentru lumină."] },
  "pc-06": {
    aboutCreator: [5, "A adus exact publicul de gameri pe care îl voiam la turneu."],
    aboutBusiness: [5, "Au răspuns repede la întrebări și au plătit fără nicio întârziere."],
  },
  "pc-07": {
    aboutCreator: [4, "Postare corectă, dar publicul lui e mai mult pe TikTok decât pe Instagram."],
    aboutBusiness: [4, "Produs bun. Data de livrare s-a mutat o dată, dar am fost anunțați din timp."],
  },
  "pc-08": {
    aboutCreator: [5, "Clipul cu seara de vineri a umplut sala. Lucrăm din nou cu el."],
    aboutBusiness: [5, "Atmosferă bună și brief scurt, fără să ne încurce cu zece cerințe."],
  },
  "pc-09": {
    aboutCreator: [3, "Clip frumos și multe vizualizări, dar abonamentele vândute nu au acoperit costul."],
    aboutBusiness: [4, "Echipă de treabă. Publicul meu e mai mult pentru alergare decât pentru sală."],
  },
  "pc-10": {
    aboutCreator: [5, "Profesionist de la primul mesaj. Perechile din postare s-au vândut în aceeași săptămână."],
    aboutBusiness: [5, "Au trimis produsele repede și ne-au lăsat libertate la filmare."],
  },
  "pc-11": { aboutCreator: [5, "Traseul filmat a adus înscrieri noi la crosul de toamnă."] },
  "pc-12": { aboutCreator: [5, "Story-uri simple care au vândut mai mult decât ne așteptam pentru prețul lor."] },
  "pc-13": {
    aboutCreator: [5, "Ton sincer, fără promisiuni exagerate. Exact cum vrem să vorbim despre produse."],
    aboutBusiness: [5, "Reguli clare despre ce putem spune și ce nu. Colaborare liniștită."],
  },
  "pc-14": {
    aboutCreator: [5, "Cel mai bun raport pe care l-am avut pe TikTok: mic ca preț, multe vânzări."],
    aboutBusiness: [5, "Plata a venit imediat după ce am livrat. Revin oricând."],
  },
  "pc-15": { aboutCreator: [4, "Reel bun, cu oraș și oameni reali. Livrat cu o zi întârziere."] },
  "pc-16": {
    aboutCreator: [4, "Postare frumoasă, dar codul a fost folosit de puțini. Merită încercat pe reel."],
    aboutBusiness: [4, "Firmă serioasă. Briefului îi lipsea un termen clar, l-am stabilit pe chat."],
  },
  "pc-17": {
    aboutCreator: [5, "Cea mai ieftină colaborare de până acum și una dintre cele mai bune."],
    aboutBusiness: [5, "Au fost flexibili cu ora de filmare și ne-au primit foarte frumos."],
  },
  "pc-18": { aboutCreator: [5, "Clipul cu meniul zilei a adus clienți noi la prânz."] },
  "pc-19": {
    aboutCreator: [4, "Postare frumoasă și sinceră; ne-am fi dorit și o poveste în aceeași zi."],
    aboutBusiness: [5, "Produs bun și reguli clare despre ce nu avem voie să promitem."],
  },
  "pc-20": { aboutCreator: [4, "Reel elegant, cu lumină bună. Programările au crescut ușor."] },
  "pc-21": {
    aboutCreator: [5, "UGC autentic, filmat la noi în sală. Îl folosim și în reclame."],
    aboutBusiness: [5, "Plată la timp și oameni care înțeleg cum arată conținutul de fitness."],
  },
  "pc-22": { aboutCreator: [5, "Rețeta filmată a mers foarte bine; am rămas fără boluri în weekend."] },
  "pc-23": {
    aboutCreator: [5, "Recenzie lungă, documentată și corectă. Comentariile au fost pline de întrebări bune."],
    aboutBusiness: [5, "Ne-au trimis produsul devreme, așa că am avut timp să-l testez cum trebuie."],
  },
  "pc-24": {
    aboutCreator: [4, "Reel frumos din Brașov. Puține rezervări, dar fiecare a contat."],
    aboutBusiness: [4, "Cazare bună și traseu clar. Am primit detaliile cam târziu."],
  },
  "pc-25": {
    aboutCreator: [4, "Multe vizualizări și sală plină, dar biletele cu cod au acoperit costul la limită."],
    aboutBusiness: [5, "Organizare foarte bună și o seară care chiar a meritat filmată."],
  },
  "pc-26": {
    aboutCreator: [5, "Clipuri calde, filmate acasă, exact stilul nostru. Le folosim pe toate."],
    aboutBusiness: [5, "Produse frumoase și un brief scurt, cu exemple. Ușor de lucrat."],
  },
  "pc-27": {
    aboutCreator: [4, "Reel profesionist. Vânzările au acoperit costul, fără să-l depășească mult."],
    aboutBusiness: [5, "Comunicare clară și plată sigură prin Collably."],
  },
  "pc-28": {
    aboutCreator: [4, "Imagini foarte bune, dar rezervările vin greu din clipuri, chiar și bune."],
    aboutBusiness: [4, "Destinație frumoasă. Programul filmării s-a schimbat de două ori."],
  },
  "pc-29": {
    aboutCreator: [5, "Mamele din comunitatea ei au cumpărat imediat. Natural și cald."],
    aboutBusiness: [5, "Jucării frumoase și o firmă care răspunde repede."],
  },
};

/** Reviews about one creator, as `[stars]` (the rating is computed from these). */
export function creatorStars(creatorId: string): Stars[] {
  return PAST_COLLABS.filter((c) => c.creatorId === creatorId).flatMap((c) => {
    const review = COLLAB_REVIEWS[c.id];
    return review ? [review.aboutCreator[0]] : [];
  });
}
