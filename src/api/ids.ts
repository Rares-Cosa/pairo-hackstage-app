/** Ids are random UUIDs (text); the seed uses fixed ids. Times are ISO-8601 UTC. */
export const newId = (): string => crypto.randomUUID();

export const nowIso = (): string => new Date().toISOString();
