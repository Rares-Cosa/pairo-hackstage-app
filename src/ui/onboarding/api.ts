/**
 * The four calls onboarding makes (contract/api.ts). A route that does not exist yet (404) falls back to
 * `mock.ts`, said out loud in the result (`mock: true`) so the screen can show it.
 * TODO(merge): switch to the typed client `src/ui/api-client.ts` (branch ui) and delete the mock.
 */
import { Me, type CreateProfileRequest } from "@contract/api";
import type { Role } from "@contract/domain";
import { StyleProfile } from "@contract/style";
import type { Answers } from "./flow";
import { mockProfileId, mockStyle } from "./mock";

export class OnboardingError extends Error {
  constructor(message: string, readonly needsLogin = false) {
    super(message);
  }
}

type Result<T> = { data: T; mock: boolean };

async function call(method: "GET" | "POST", url: string, body?: unknown): Promise<Response | null> {
  const response = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 404) return null;
  if (response.status === 401) throw new OnboardingError("Nu ești în cont sau sesiunea a expirat. Intră din nou; răspunsurile rămân.", true);
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    const message = typeof detail?.error === "string" ? detail.error : `Serverul a răspuns ${response.status}.`;
    throw new OnboardingError(message);
  }
  return response;
}

/** GET /api/me → who is logged in (null when nobody is). */
export async function currentUser(): Promise<Me | null> {
  const response = await fetch("/api/me", { credentials: "same-origin" });
  if (!response.ok) return null;
  const parsed = Me.safeParse(await response.json());
  return parsed.success ? parsed.data : null;
}

/** POST /api/auth/login — passwordless: email + role. */
export async function login(email: string, role: Role): Promise<Result<Me>> {
  const response = await call("POST", "/api/auth/login", { email, role });
  if (!response) return { data: { userId: "mock-user", email, role, profileId: null }, mock: true };
  return { data: Me.parse(await response.json()), mock: false };
}

/** POST /api/profiles → the new profile id. A 409 (the account already has one) returns the existing id. */
export async function saveProfile(body: CreateProfileRequest): Promise<Result<string>> {
  const response = await fetch("/api/profiles", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 409) {
    const me = await currentUser();
    if (me?.profileId) return { data: me.profileId, mock: false };
  }
  if (response.status === 404) return { data: mockProfileId(body.role), mock: true };
  if (response.status === 401) throw new OnboardingError("Nu ești în cont sau sesiunea a expirat. Intră din nou; răspunsurile rămân.", true);
  if (!response.ok) throw new OnboardingError(`Nu am putut salva profilul (serverul a răspuns ${response.status}).`);
  const json = (await response.json()) as { id?: unknown };
  if (typeof json.id !== "string") throw new OnboardingError("Profilul nu a primit un cod.");
  return { data: json.id, mock: false };
}

export const STYLE_ROLES = ["creator", "business", "videographer"] as const;
export type StyleRole = (typeof STYLE_ROLES)[number];
export const hasStyle = (role: Role): role is StyleRole => (STYLE_ROLES as readonly Role[]).includes(role);

/** M6 "Analizează automat": AI fills the style from the answers (+ the profile link, stored only). */
export async function analyzeStyle(role: StyleRole, id: string, answers: Answers): Promise<Result<StyleProfile>> {
  const url = answers.profileUrl.trim();
  const body = /^https?:\/\/\S+$/.test(url) ? { profileUrl: url } : {};
  const response = await call("POST", `/api/style/${role}/${encodeURIComponent(id)}/analyze`, body);
  if (!response) return { data: mockStyle(role, id, answers), mock: true };
  return { data: StyleProfile.parse(await response.json()), mock: false };
}
