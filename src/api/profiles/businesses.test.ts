import { describe, expect, it } from "vitest";
import { CreateProfileRequest } from "@contract/api";
import { register } from "../accounts/auth";
import { seededDb } from "../testing";
import { getBusiness } from "./businesses";
import { createProfile } from "./service";

const BODY = {
  role: "business",
  name: "Cafeneaua din Colț",
  industry: "food-drinks",
  reach: "local",
  location: { city: "Botoșani", country: "RO" },
  goals: ["sales"],
  budget: { min: 300, max: 750 },
  offerings: ["physical-store"],
  website: "https://cafeneaua-din-colt.example",
  successMetric: "code-sales",
  customer: { ageRange: "25-34", womenShare: 0.5 },
};

describe("business industry in its own words", () => {
  it("is saved and read back next to the listed industry", () => {
    const db = seededDb();
    const { me } = register(db, { email: "firma@exemplu.test", password: "parola-buna-1", role: "business" });
    const { id } = createProfile(db, me, CreateProfileRequest.parse({ ...BODY, industryText: "Cafenea de specialitate" }));
    expect(getBusiness(db, id)).toMatchObject({ industry: "food-drinks", industryText: "Cafenea de specialitate" });
  });

  it("is empty when not given, and refused over 80 characters", () => {
    const db = seededDb();
    const { me } = register(db, { email: "firma2@exemplu.test", password: "parola-buna-1", role: "business" });
    const { id } = createProfile(db, me, CreateProfileRequest.parse(BODY));
    expect(getBusiness(db, id)?.industryText).toBe("");
    expect(CreateProfileRequest.safeParse({ ...BODY, industryText: "x".repeat(81) }).success).toBe(false);
  });
});
