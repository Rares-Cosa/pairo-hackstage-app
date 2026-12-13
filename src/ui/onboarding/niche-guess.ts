/**
 * "Altceva" at "Ce vinde firma ta?": the profile still needs a listed niche (contract: `industry`), so the business's
 * own words pick the closest one by word start; with no hit it is "Viața din oraș". The typed text is what people see.
 */
import type { Niche } from "@contract/domain";
import { fold } from "./cities";

const WORDS: Partial<Record<Niche, string[]>> = {
  fashion: ["haine", "imbracaminte", "rochi", "croitor", "bijuteri", "accesori", "moda", "boutique", "incaltaminte", "pantofi"],
  "sneakers-streetwear": ["sneaker", "adidasi", "streetwear", "skate"],
  beauty: ["salon", "coafor", "frizer", "barber", "cosmetic", "machiaj", "makeup", "unghii", "manichiur", "wellness", "parfum", "estetic"],
  fitness: ["sala de sport", "sala de forta", "fitness", "gym", "yoga", "pilates", "sport", "nutriti", "supliment", "crossfit"],
  "food-drinks": ["cafe", "restaurant", "bistro", "patiser", "cofetar", "brutar", "pizz", "bar", "vinuri", "vinotec", "crama", "bere", "catering", "mancare", "burger", "ceai", "ciocolat"],
  travel: ["hotel", "pensiun", "turism", "cazare", "calatori", "agentie de turism", "camping"],
  tech: ["software", "aplicati", "electronic", "telefo", "gadget", "web", "calculatoare", "laptop"],
  gaming: ["gaming", "jocuri", "esports", "console"],
  music: ["muzic", "instrument", "studio de inregistrari", "concert", "dj"],
  "art-design": ["design", "arta", "galeri", "foto", "tatua", "ceramic", "print"],
  "home-living": ["mobil", "decor", "casa", "gradin", "imobiliar", "constructi", "amenajar", "flori", "florar"],
  parenting: ["copii", "bebe", "jucari", "gradinita", "after school", "mamici"],
};

/** Longest keys first, so "barber" wins over "bar". */
const KEYS = (Object.entries(WORDS) as [Niche, string[]][])
  .flatMap(([niche, keys]) => keys.map((key) => ({ niche, key })))
  .sort((x, y) => y.key.length - x.key.length);

export function guessNiche(text: string): Niche {
  const folded = ` ${fold(text).replace(/[^a-z0-9]+/g, " ")}`;
  return KEYS.find(({ key }) => folded.includes(` ${key}`))?.niche ?? "local-life";
}
