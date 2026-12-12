"use client";
/**
 * Business screens (the team, 12.12): company (+ one sentence, how you sell) · where customers find you (site / profiles,
 * at least one) · reach (+ city, always) · goals (max 2) · how you measure the result · budget · typical customer.
 * Links are only stored and shown, never opened or fetched.
 */
import { GOALS, NICHES, REACHES, type Platform } from "@contract/domain";
import { BUSINESS_OFFERINGS, SUCCESS_METRICS } from "@contract/profile";
import { BUDGET_BANDS } from "@contract/onboarding";
import { QUICK_CITIES } from "./cities";
import { BUDGET_LABELS, GOAL_LABELS, METRIC_LABELS, NICHE_LABELS, OFFERING_LABELS, REACH_LABELS } from "./labels";
import { Chip, CityPicker, Field, Group, TextInput } from "./parts";
import { AgeGender } from "./steps-creator";
import { HandleRow } from "./steps-platforms";
import { toggle, type StepScreens } from "./steps-shared";

/** Up to 3 profiles next to the site (contract allows 4 socials; the team: site + up to 3). */
const SOCIAL_PLATFORMS: Platform[] = ["instagram", "tiktok", "facebook"];

export const BUSINESS_SCREENS: StepScreens = {
  company: {
    title: () => "Ce vinde firma ta?",
    line: () => "Numele, domeniul și cum vinzi. Dacă domeniul nu e în listă, alegi „Altceva” și îl scrii tu.",
    Body: ({ a, set, tone, hint }) => (
      <div>
        <Field id="company" label="Numele firmei">
          <TextInput id="company" value={a.companyName} onChange={(companyName) => set({ companyName })} placeholder="ex. Sneakers Corner" autoComplete="organization" />
        </Field>
        <Field id="bio" label="Ce faci, într-o frază (opțional)">
          <TextInput id="bio" value={a.bio} onChange={(bio) => set({ bio: bio.slice(0, 120) })} placeholder="ex. Sneakers și streetwear în centrul Botoșanilor" />
        </Field>
        <Group label="Cum vinzi? (până la 3)">
          {BUSINESS_OFFERINGS.map((o) => (
            <Chip
              key={o}
              tone={tone}
              selected={a.offerings.includes(o)}
              onClick={() => {
                const { next, full } = toggle(a.offerings, o, 3);
                if (full) return hint("Maximum 3. Scoate una ca să alegi alta.");
                set({ offerings: next });
              }}
            >
              {OFFERING_LABELS[o]}
            </Chip>
          ))}
        </Group>
        <Group label="Domeniul">
          {NICHES.map((n) => (
            <Chip key={n} tone={tone} selected={!a.industryOther && a.industry === n} onClick={() => set({ industry: n, industryOther: false })}>
              {NICHE_LABELS[n]}
            </Chip>
          ))}
          <Chip tone={tone} selected={a.industryOther} onClick={() => set({ industry: null, industryOther: true })}>
            Altceva
          </Chip>
        </Group>
        {a.industryOther && (
          <div className="ob-enter">
            <Field id="industry-text" label="Ce domeniu?">
              <TextInput id="industry-text" value={a.industryText} onChange={(industryText) => set({ industryText })} placeholder="ex. Cafenea de specialitate" maxLength={80} />
            </Field>
          </div>
        )}
      </div>
    ),
  },
  links: {
    title: () => "Unde te găsesc clienții?",
    line: () => "Site-ul sau cel puțin un profil. Creatorii îl pun în clip; noi nu deschidem linkul.",
    Body: ({ a, set }) => (
      <div>
        <Field id="website" label="Magazin online sau pagina firmei">
          <TextInput id="website" value={a.website} onChange={(website) => set({ website })} placeholder="ex. pasul.ro" autoComplete="url" />
        </Field>
        <div className="mt-6">
          {SOCIAL_PLATFORMS.map((p) => (
            <HandleRow key={p} platform={p} optional value={a.socials[p] ?? ""} onChange={(text) => set({ socials: { ...a.socials, [p]: text } })} />
          ))}
        </div>
      </div>
    ),
  },
  reach: {
    title: () => "Unde sunt clienții tăi?",
    line: () => "Un brief local caută creatori din orașul tău.",
    Body: ({ a, set, tone }) => (
      <div>
        <div className="mt-6 flex flex-wrap gap-2">
          {REACHES.map((r) => (
            <Chip key={r} tone={tone} selected={a.reach === r} onClick={() => set({ reach: r })}>
              {REACH_LABELS[r].title}
            </Chip>
          ))}
        </div>
        {a.reach && (
          <div className="ob-enter">
            <p className="ob-label mt-6">{a.reach === "local" ? "În ce oraș?" : "Orașul firmei"}</p>
            <CityPicker value={a.city} onChange={(city) => set({ city })} quick={QUICK_CITIES} tone={tone} />
          </div>
        )}
      </div>
    ),
  },
  goals: {
    title: () => "Ce vrei să obții?",
    line: () => "Maximum 2 obiective. Așa știm ce contează mai mult.",
    Body: ({ a, set, hint }) => (
      <div className="mt-6 flex flex-wrap gap-2">
        {GOALS.map((g) => (
          <Chip
            key={g}
            tone="coral"
            selected={a.goals.includes(g)}
            onClick={() => {
              const { next, full } = toggle(a.goals, g, 2);
              if (full) return hint("Maximum 2. Scoate unul ca să alegi altul.");
              set({ goals: next });
              hint(next.length ? `${next.length} din 2 alese` : "");
            }}
          >
            {GOAL_LABELS[g]}
          </Chip>
        ))}
      </div>
    ),
  },
  metric: {
    title: () => "Cum măsori rezultatul?",
    line: () => "Una singură. Rezultatele și campania optimă se ordonează după ea.",
    Body: ({ a, set, tone }) => (
      <div className="mt-6 flex flex-wrap gap-2">
        {SUCCESS_METRICS.map((m) => (
          <Chip key={m} tone={tone} selected={a.successMetric === m} onClick={() => set({ successMetric: m })}>
            {METRIC_LABELS[m]}
          </Chip>
        ))}
      </div>
    ),
  },
  budget: {
    title: () => "Cât investești într-o colaborare?",
    line: () => "Benzile urmează prețurile reale din România. Creatorii peste buget apar și ei, marcați.",
    Body: ({ a, set, tone }) => (
      <div className="mt-6 flex flex-wrap gap-2">
        {BUDGET_BANDS.map((b) => (
          <Chip key={b.id} tone={tone} selected={a.budgetBand === b.id} onClick={() => set({ budgetBand: b.id })}>
            {BUDGET_LABELS[b.id]}
          </Chip>
        ))}
      </div>
    ),
  },
  customer: {
    title: () => "Cine e clientul tău tipic?",
    line: () => "Îl potrivim cu publicul creatorilor.",
    Body: AgeGender,
  },
};
