"use client";
/**
 * Videographer screens (the team, 12.12) and the artist / event proposal (built from contract/artist.ts and
 * contract/event.ts until the team decides their questions).
 */
import { VIDEO_SPECIALTIES, EQUIPMENT_LEVELS } from "@contract/videographer";
import { ARTIST_KINDS, MUSIC_GENRES } from "@contract/artist";
import { EVENT_KINDS } from "@contract/event";
import { QUICK_CITIES } from "./cities";
import { ARTIST_DELIVERABLES } from "./flow";
import { ARTIST_KIND_LABELS, EQUIPMENT_LABELS, EVENT_KIND_LABELS, GENRE_LABELS, SEEKING_LABELS, SPECIALTY_LABELS } from "./labels";
import { Chip, CityPicker, Field, Row, Stepper, TextInput } from "./parts";
import { PriceList } from "./steps-creator";
import { toggle, type StepProps, type StepScreens } from "./steps-shared";

const chipsOf = <T extends string>(
  { tone }: StepProps,
  values: readonly T[],
  label: (v: T) => string,
  isOn: (v: T) => boolean,
  pick: (v: T) => void,
) => (
  <div className="mt-6 flex flex-wrap gap-2">
    {values.map((v) => (
      <Chip key={v} tone={tone} selected={isOn(v)} onClick={() => pick(v)}>
        {label(v)}
      </Chip>
    ))}
  </div>
);

const VIDEO_PRICES = [
  ["perClip", "Un clip"],
  ["halfDay", "O jumătate de zi"],
  ["fullDay", "O zi întreagă"],
] as const;

export const OTHER_SCREENS: StepScreens = {
  cityRadius: {
    title: ({ role }) => (role === "artist" ? "De unde ești și cât te deplasezi?" : "De unde filmezi și cât te deplasezi?"),
    line: () => "Orașul brief-ului trebuie să fie în raza ta.",
    Body: ({ a, set, tone }) => (
      <div>
        <CityPicker value={a.city} onChange={(city) => set({ city })} quick={QUICK_CITIES} tone={tone} />
        <div className="mt-6">
          <Row label="Cât te deplasezi" htmlFor="radius">
            <Stepper id="radius" label="Distanța" unit="km" value={a.travelRadiusKm} step={10} max={2000} onChange={(v) => set({ travelRadiusKm: v })} />
          </Row>
        </div>
      </div>
    ),
  },
  specialties: {
    title: () => "Ce filmezi?",
    line: () => "Alege tot ce faci.",
    Body: (p) =>
      chipsOf(p, VIDEO_SPECIALTIES, (v) => SPECIALTY_LABELS[v], (v) => p.a.specialties.includes(v), (v) => p.set({ specialties: toggle(p.a.specialties, v).next })),
  },
  equipment: {
    title: () => "Cu ce filmezi?",
    line: () => "Echipamentul principal.",
    Body: (p) => chipsOf(p, EQUIPMENT_LEVELS, (v) => EQUIPMENT_LABELS[v].title, (v) => p.a.equipment === v, (v) => p.set({ equipment: v })),
  },
  videoPrices: {
    title: () => "Cât ceri?",
    line: () => "Pentru un clip, o jumătate de zi și o zi întreagă.",
    Body: ({ a, set }) => (
      <div className="mt-6">
        {VIDEO_PRICES.map(([key, label]) => (
          <Row key={key} label={label} htmlFor={`v-${key}`}>
            <Stepper id={`v-${key}`} label={label} unit="lei" step={50} value={a.videoPrices[key]} onChange={(v) => set({ videoPrices: { ...a.videoPrices, [key]: v } })} />
          </Row>
        ))}
      </div>
    ),
  },
  deliveryDays: {
    title: () => "În câte zile livrezi?",
    line: () => "De la filmare la materialul final.",
    Body: (p) => chipsOf(p, ["2", "3", "5", "7", "14"] as const, (v) => `${v} zile`, (v) => p.a.deliveryDays === Number(v), (v) => p.set({ deliveryDays: Number(v) })),
  },
  artistKind: {
    title: () => "Ce fel de artist ești?",
    line: () => "DJ, trupă sau artist solo.",
    Body: (p) => chipsOf(p, ARTIST_KINDS, (v) => ARTIST_KIND_LABELS[v], (v) => p.a.artistKind === v, (v) => p.set({ artistKind: v })),
  },
  genres: {
    title: () => "Ce cânți?",
    line: () => "Până la 3 genuri.",
    Body: (p) =>
      chipsOf(p, MUSIC_GENRES, (v) => GENRE_LABELS[v], (v) => p.a.genres.includes(v), (v) => {
        const { next, full } = toggle(p.a.genres, v, 3);
        if (full) return p.hint("Maximum 3. Scoate unul ca să alegi altul.");
        p.set({ genres: next });
      }),
  },
  artistDeliverables: {
    title: () => "Ce oferi și de la cât?",
    line: () => "Set live, plasare de produs, licență de jingle sau apariție.",
    Body: (p) => <PriceList {...p} list={ARTIST_DELIVERABLES} />,
  },
  eventName: {
    title: () => "Cum se numește evenimentul?",
    line: () => "Numele și tipul evenimentului.",
    Body: (p) => (
      <div>
        <Field id="event-name" label="Numele evenimentului">
          <TextInput id="event-name" value={p.a.eventName} onChange={(eventName) => p.set({ eventName })} placeholder="ex. Festivalul de Vară" />
        </Field>
        {chipsOf(p, EVENT_KINDS, (v) => EVENT_KIND_LABELS[v], (v) => p.a.eventKind === v, (v) => p.set({ eventKind: v }))}
      </div>
    ),
  },
  eventWhen: {
    title: () => "Când și unde are loc?",
    line: () => "Data și orașul.",
    Body: ({ a, set, tone }) => (
      <div>
        <Field id="event-date" label="Data">
          <TextInput id="event-date" type="date" value={a.eventDate} onChange={(eventDate) => set({ eventDate })} />
        </Field>
        <CityPicker value={a.city} onChange={(city) => set({ city })} quick={QUICK_CITIES} tone={tone} />
      </div>
    ),
  },
  eventAudience: {
    title: () => "Câți oameni aștepți?",
    line: () => "O estimare e de ajuns.",
    Body: ({ a, set }) => (
      <div className="mt-6">
        <Row label="Participanți" htmlFor="audience">
          <Stepper id="audience" label="Participanți" value={a.expectedAudience} step={100} onChange={(v) => set({ expectedAudience: v })} />
        </Row>
      </div>
    ),
  },
  seeking: {
    title: () => "Pe cine cauți?",
    line: () => "Alege tot ce îți trebuie.",
    Body: (p) =>
      chipsOf(p, ["artist", "creator", "videographer"] as const, (v) => SEEKING_LABELS[v], (v) => p.a.seeking.includes(v), (v) => p.set({ seeking: toggle(p.a.seeking, v).next })),
  },
};
