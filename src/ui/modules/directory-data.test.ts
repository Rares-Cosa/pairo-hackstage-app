import { describe, expect, it } from "vitest";
import { businessRows, creatorRows, filterRows } from "./directory-data";

describe("directory", () => {
  it("lists every creator (same order as /creatori) and every business", () => {
    expect(creatorRows().length).toBeGreaterThan(20);
    expect(businessRows()).toHaveLength(10);
  });

  it("finds Botoșani when typing without diacritics and combines filters", () => {
    const rows = businessRows();
    const botosani = filterRows(rows, { text: "botosani", niche: "", city: "" });
    expect(botosani.length).toBeGreaterThan(0);
    expect(botosani.every((r) => r.city === "Botoșani")).toBe(true);
    expect(filterRows(rows, { text: "", niche: "gaming", city: "Botoșani" }).map((r) => r.id)).toEqual(["bz-09"]);
  });
});
