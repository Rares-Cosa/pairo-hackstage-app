"use client";
/** What every step screen receives, plus the small helpers they share. */
import type { ReactNode } from "react";
import type { Role } from "@contract/domain";
import type { Answers, StepId } from "./flow";
import type { Tone } from "./parts";

export type StepProps = { a: Answers; set: (patch: Partial<Answers>) => void; role: Role; tone: Tone; hint: (text: string) => void };
export type StepScreen = { title: (p: StepProps) => string; line?: (p: StepProps) => string; Body: (p: StepProps) => ReactNode };
export type StepScreens = Partial<Record<StepId, StepScreen>>;

/** Add or remove one item; a full list refuses new items (the caller tells the person why). */
export function toggle<T>(list: readonly T[], item: T, max = Infinity): { next: T[]; full: boolean } {
  if (list.includes(item)) return { next: list.filter((x) => x !== item), full: false };
  if (list.length >= max) return { next: [...list], full: true };
  return { next: [...list, item], full: false };
}
