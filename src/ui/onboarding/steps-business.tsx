"use client";
/** Business screens (Rafael, 12.12): company · reach (+ city, always) · goals (max 2) · budget · typical customer (optional). */
import { GOALS, NICHES, REACHES } from "@contract/domain";
import { BUDGET_BANDS } from "@contract/onboarding";
import { QUICK_CITIES } from "./cities";
import { BUDGET_LABELS, GOAL_LABELS, NICHE_LABELS, REACH_LABELS } from "./labels";
import { Chip, CityPicker, Field, Group, TextInput } from "./parts";
import { AgeGender } from "./steps-creator";
import { toggle, type StepScreens } from "./steps-shared";

export const BUSINESS_SCREENS: StepScreens = {
  company: {
    title: () => "Ce vinde firma ta?",
    line: () => "Numele firmei și domeniul.",
    Body: ({ a, set, tone }) => (
      <div>
        <Field id="company" label="Numele firmei">
          <TextInput id="company" value={a.companyName} onChange={(companyName) => set({ companyName })} placeholder="ex. Sneakers Corner" autoComplete="organization" />
        </Field>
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
    line: () => "Opțional. Îl potrivim cu publicul creatorilor.",
    Body: AgeGender,
  },
};
