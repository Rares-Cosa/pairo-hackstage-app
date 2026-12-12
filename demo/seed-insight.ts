/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 * Part of the seed (import from `demo/seed.ts`): M3 business insight for bz-01 and the 24 shop reviews it was made from.
 */
import { z } from "zod";
import { BusinessInsight } from "../contract/insight";

/** A public review of the shop (demo-only shape: the input of M3; fictional authors, first name + initial). */
export type ShopReview = { id: string; businessId: string; author: string; rating: 1 | 2 | 3 | 4 | 5; text: string; date: string };

const reviews: [string, ShopReview["rating"], string, string][] = [
  ["Andrei M.", 5, "Perechi originale, cu factură. Mi-au explicat și cum le curăț.", "2026-03-04"],
  ["Ioana P.", 5, "M-au ajutat să aleg mărimea corectă, fără să mă grăbească.", "2026-03-19"],
  ["Radu T.", 4, "Produse originale, dar mărimea 46 nu era pe stoc.", "2026-04-02"],
  ["Elena C.", 5, "Am cumpărat cadou pentru băiat. Băieții de acolo chiar știu ce vând.", "2026-04-15"],
  ["Mihai D.", 3, "Prețuri cam mari pentru buzunar de student. Nicio reducere pentru studenți.", "2026-04-28"],
  ["Cristina B.", 5, "Siguranța că e original contează. Aici nu am avut emoții.", "2026-05-06"],
  ["Sorin A.", 4, "Am văzut o pereche pe Instagram, dar în magazin nu mai era. Pagina nu e la zi.", "2026-05-21"],
  ["Larisa V.", 5, "Sfaturi bune de mărime: am luat o jumătate mai mare și a fost perfect.", "2026-06-03"],
  ["George N.", 5, "Originale, verificate, și ți le arată la lumină. Recomand.", "2026-06-17"],
  ["Bogdan F.", 2, "Mărimile mari se termină mereu. Am venit de două ori degeaba.", "2026-06-30"],
  ["Ana-Maria R.", 5, "Magazin mic, atmosferă de cartier, te simți binevenit.", "2026-07-11"],
  ["Ștefan G.", 4, "Bună selecție, dar aș vrea să postați mai des ce aveți nou.", "2026-07-25"],
  ["Diana L.", 5, "Am schimbat mărimea fără nicio problemă, în aceeași zi.", "2026-08-08"],
  ["Paul I.", 4, "Perechi originale. Prețul e corect pentru ce primești, dar nu e mic.", "2026-08-22"],
  ["Alina S.", 5, "Vânzătorul m-a sfătuit sincer să nu iau modelul mai scump. Respect.", "2026-09-05"],
  ["Vlad C.", 5, "Singurul loc din Botoșani unde am găsit modelul ăsta original.", "2026-09-14"],
  ["Teodor M.", 3, "Pe Instagram scria că au mărimea mea, dar nu era adevărat. Stoc neactualizat.", "2026-09-27"],
  ["Monica Ț.", 5, "Fiul meu e încântat. Ne-au explicat diferențele dintre modele.", "2026-10-06"],
  ["Cătălin P.", 4, "Mi-ar plăcea un cod de reducere pentru clienții care revin.", "2026-10-15"],
  ["Irina D.", 5, "Produse originale și ambalate frumos pentru cadou.", "2026-10-24"],
  ["Robert H.", 3, "Lipsesc mărimile peste 45. În rest, totul bine.", "2026-11-02"],
  ["Oana B.", 5, "Am venit după reelul unui creator din oraș și am folosit codul. Merită.", "2026-11-09"],
  ["Lucian Ș.", 4, "Prețuri puțin peste online, dar aici știi sigur că sunt originale.", "2026-11-18"],
  ["Gabriela T.", 5, "Oameni de treabă, sfaturi de îngrijire primite gratuit.", "2026-11-27"],
];

export const SHOP_REVIEWS: ShopReview[] = reviews.map(([author, rating, text, date], i) => ({
  id: `sr-${String(i + 1).padStart(2, "0")}`,
  businessId: "bz-01",
  author,
  rating,
  text,
  date,
}));

export const BUSINESS_INSIGHTS = z.array(BusinessInsight).parse([
  {
    businessId: "bz-01",
    summary: "Magazin mic de sneakers din Botoșani, apreciat pentru perechi originale și sfaturi bune de mărime. Clienții vin mai ales din recomandări, nu din online. Prezența pe rețele e slabă: postări rare și stoc neactualizat.",
    strengths: ["Produse originale, verificate: tema cea mai des întâlnită în recenzii", "Personal care dă sfaturi sincere de mărime și îngrijire", "Atmosferă de magazin de cartier; schimbul de mărime e ușor"],
    weaknesses: ["Instagram actualizat rar; stocul din postări nu e la zi", "Mărimile mari (45+) se termină des", "Prețuri percepute ca mari de studenți; nicio reducere vizibilă"],
    onlinePresenceScore: 38,
    ownEngagementRate: 0.0062,
    segments: ["Studenți 18–24 din Botoșani", "Părinți care cumpără pentru adolescenți", "Colecționari din zona Botoșani–Onești"],
    personas: [
      { name: "Andrei, student", ageRange: "18-24", city: "Botoșani", platforms: ["instagram", "tiktok"], interests: ["sneakers", "baschet 3x3", "muzică house"], convincedBy: ["un creator local în care are încredere", "un cod de reducere"], blockers: ["prețul fără reducere", "nu știe dacă are mărimea pe stoc"] },
      { name: "Cristina, părinte", ageRange: "35-44", city: "Botoșani", platforms: ["facebook", "instagram"], interests: ["cadouri pentru copii", "calitate", "magazine din oraș"], convincedBy: ["garanția că perechea e originală", "schimb ușor de mărime"], blockers: ["teama de produse false", "drumul până în centru"] },
    ],
    recommendation: { niches: ["sneakers-streetwear", "local-life", "fashion"], audience: "18–24, Botoșani și Onești, interesați de streetwear", city: "Botoșani", campaignTypes: ["local-collab-discount-code", "unboxing-review", "in-store-event"] },
    createdAt: "2026-12-01T09:00:00Z",
    aiRunId: "seed",
  },
]);
