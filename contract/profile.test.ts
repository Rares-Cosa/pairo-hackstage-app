import { describe, expect, it } from "vitest";
import { CreateProfileRequest } from "./api";
import { parseHandle, profileInputIssues, socialUrl, WebsiteUrl } from "./profile";

const business = {
  role: "business", name: "Magazin Fictiv", industry: "sneakers-streetwear", reach: "local", location: { city: "Botoșani", country: "RO" },
  goals: ["sales"], budget: { min: 500, max: 2000 }, offerings: ["online-shop"], successMetric: "code-sales", customer: { ageRange: "18-24", womenShare: 0.5 },
};

describe("profile links and ticks", () => {
  it("reads the handle from what people paste, only from the right platform", () => {
    expect(parseHandle("instagram", "@ana.m")).toBe("ana.m");
    expect(parseHandle("instagram", "https://www.instagram.com/ana.m/?hl=ro")).toBe("ana.m");
    expect(parseHandle("tiktok", "https://www.tiktok.com/@ana.m")).toBe("ana.m");
    expect(parseHandle("instagram", "https://evil.example/ana.m")).toBeNull();
    expect(parseHandle("instagram", "ana m")).toBeNull();
  });

  it("builds the profile address itself", () => {
    expect(socialUrl("tiktok", "ana.m")).toBe("https://www.tiktok.com/@ana.m");
  });

  it("accepts only https shop links", () => {
    expect(WebsiteUrl.safeParse("https://magazin.example").success).toBe(true);
    expect(WebsiteUrl.safeParse("http://magazin.example").success).toBe(false);
    expect(WebsiteUrl.safeParse("javascript:alert(1)").success).toBe(false);
  });

  it("a new business needs a shop, page or social profile", () => {
    expect(CreateProfileRequest.safeParse(business).success).toBe(false);
    expect(CreateProfileRequest.safeParse({ ...business, socials: [{ platform: "instagram", handle: "magazin.fictiv" }] }).success).toBe(true);
    expect(CreateProfileRequest.safeParse({ ...business, website: "https://magazin.example" }).success).toBe(true);
  });

  it("names every missing answer, in Romanian, with its field", () => {
    const paths = profileInputIssues({ role: "business", socials: [], offerings: [] }).map((i) => i.path);
    expect(paths).toEqual(["website", "offerings", "successMetric", "customer"]);
    expect(profileInputIssues({ role: "creator", platforms: [{ platform: "instagram" }] })[0]?.path).toBe("platforms.0.handle");
  });
});
