import { describe, expect, it } from "vitest";
import { businessRows, creatorRows, filterRows } from "./directory-data";

describe("directory", () => {
  it("lists every creator and every business, best first", () => {
    const creators = creatorRows();
    expect(creators.length).toBeGreaterThan(20);
    expect(creators[0]!.sortKey).toBeGreaterThanOrEqual(creators[creators.length - 1]!.sortKey);
    expect(businessRows()).toHaveLength(10);
  });

  it("finds Bacău when typing without diacritics and combines filters", () => {
    const rows = businessRows();
    const bacau = filterRows(rows, { text: "bacau", niche: "", city: "" });
    expect(bacau.length).toBeGreaterThan(0);
    expect(bacau.every((r) => r.city === "Bacău")).toBe(true);
    expect(filterRows(rows, { text: "", niche: "gaming", city: "Bacău" }).map((r) => r.id)).toEqual(["bz-09"]);
  });
});
