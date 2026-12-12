/** Romanian cities offered while typing (the field accepts any city). Larger cities first. */
export const RO_CITIES = [
  "București",
  "Cluj-Napoca",
  "Timișoara",
  "Iași",
  "Constanța",
  "Craiova",
  "Brașov",
  "Galați",
  "Ploiești",
  "Oradea",
  "Brăila",
  "Arad",
  "Pitești",
  "Sibiu",
  "Bacău",
  "Târgu Mureș",
  "Baia Mare",
  "Buzău",
  "Botoșani",
  "Satu Mare",
  "Râmnicu Vâlcea",
  "Suceava",
  "Piatra Neamț",
  "Drobeta-Turnu Severin",
  "Târgu Jiu",
  "Tulcea",
  "Focșani",
  "Bistrița",
  "Reșița",
  "Alba Iulia",
  "Deva",
  "Hunedoara",
  "Slatina",
  "Vaslui",
  "Roman",
  "Zalău",
  "Sfântu Gheorghe",
  "Mamaia",
] as const;

/** Quick picks shown as chips (the prototype's ten); any other city is typed. */
export const QUICK_CITIES = ["București", "Cluj-Napoca", "Iași", "Timișoara", "Constanța", "Brașov", "Botoșani", "Oradea", "Sibiu", "Craiova"] as const;

/** "sasiu" finds "șasiu": compare without diacritics. */
export const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("ro-RO")
    .trim();
