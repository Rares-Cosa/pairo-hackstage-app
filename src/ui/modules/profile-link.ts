/** Public profile of a seeded party (src/ui/profile, routes /creatori/[id] and /afaceri/[id]): bz-… = a business, else a creator. */
export const profileHref = (id: string) => (id.startsWith("bz-") ? `/afaceri/${id}` : `/creatori/${id}`);
