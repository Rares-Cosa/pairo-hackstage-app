/** Stand-in profile id while `POST /api/profiles` is not reachable (404). Delete after the merge (see api.ts). */
export const mockProfileId = (role: string) => `local-${role}-${Date.now().toString(36)}`;
