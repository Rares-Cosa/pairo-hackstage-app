/**
 * The calls onboarding makes (contract/api.ts). It follows the app's switch (`USE_MOCK` in src/ui/api-client.ts):
 * in mock mode the profile goes into the ui mock session, so login → onboarding → home works without the api.
 * Against the real api, a route that does not exist yet (404) falls back to `mock.ts`, said out loud in the
 * result (`mock: true`) so the screen can show it.
 */
import { Me, type CreateProfileRequest } from "@contract/api";
import type { Role } from "@contract/domain";
import { USE_MOCK } from "@/ui/api-client";
import { load as loadMockSession, save as saveMockSession } from "@/ui/mock-store";
import { mockProfileId } from "./mock";

export class OnboardingError extends Error {
  constructor(message: string, readonly needsLogin = false) {
    super(message);
  }
}

type Result<T> = { data: T; mock: boolean };

/** GET /api/me → who is logged in (null when nobody is). */
export async function currentUser(): Promise<Me | null> {
  if (USE_MOCK) return loadMockSession().me ?? null;
  const response = await fetch("/api/me", { credentials: "same-origin" });
  if (!response.ok) return null;
  const parsed = Me.safeParse(await response.json());
  return parsed.success ? parsed.data : null;
}

/** POST /api/profiles → the new profile id. A 409 (the account already has one) returns the existing id. */
export async function saveProfile(body: CreateProfileRequest): Promise<Result<string>> {
  if (USE_MOCK) return saveMockProfile(body.role);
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

/** Mock mode: the logged-in mock user gets the new profile id, so the app shell treats the account as onboarded. */
function saveMockProfile(role: Role): Result<string> {
  const session = loadMockSession();
  if (!session.me) throw new OnboardingError("Nu ești în cont sau sesiunea a expirat. Intră din nou; răspunsurile rămân.", true);
  const id = mockProfileId(role);
  session.me = { ...session.me, profileId: id };
  const account = session.accounts?.[session.me.email];
  if (account) account.profileId = id;
  saveMockSession();
  return { data: id, mock: true };
}
