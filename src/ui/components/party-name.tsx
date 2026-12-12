"use client";
import type { Deliverable } from "@contract/domain";
import { api } from "../api-client";
import { useAsync } from "../use-async";
import { Avatar } from "./states";

const ARTIST_DELIVERABLES: Deliverable[] = ["live-set", "product-placement", "jingle-license", "appearance"];

/** Which profile route to read for a party in an offer or a campaign (artists and videographers have their own). */
export function partyRoleFor(deliverable: Deliverable): "creator" | "artist" | "videographer" {
  if (ARTIST_DELIVERABLES.includes(deliverable)) return "artist";
  return deliverable === "video-shoot" ? "videographer" : "creator";
}

export function usePartyName(id: string, deliverable: Deliverable): string {
  const { state } = useAsync(`party-${id}`, () => api.party(id, partyRoleFor(deliverable)));
  return state.status === "ready" ? state.data.displayName : "…";
}

/** Avatar + name of the delivering party, loaded from its profile. */
export function PartyName({ id, deliverable, detail }: { id: string; deliverable: Deliverable; detail?: string }) {
  const name = usePartyName(id, deliverable);
  return (
    <span className="flex min-w-0 items-center gap-4">
      <Avatar name={name} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-lg font-semibold">{name}</span>
        {detail && <span className="text-sm text-muted-foreground">{detail}</span>}
      </span>
    </span>
  );
}
