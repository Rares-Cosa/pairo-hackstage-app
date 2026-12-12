"use client";
/** Client entry points for the profile routes (AppShell takes a render prop, so it cannot be used from a server page). */
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { Me } from "@contract/api";
import { AppShell, ownProfileHref } from "../components/app-shell";
import { Loading } from "../components/states";
import { BusinessProfileScreen } from "./business-profile";
import { CreatorProfileScreen } from "./creator-profile";

export const CreatorProfileRoute = ({ id }: { id: string }) => (
  <AppShell>{(me) => <CreatorProfileScreen id={id} me={me} />}</AppShell>
);
export const BusinessProfileRoute = ({ id }: { id: string }) => (
  <AppShell>{(me) => <BusinessProfileScreen id={id} me={me} />}</AppShell>
);

function GoToOwn({ me }: { me: Me }) {
  const router = useRouter();
  useEffect(
    () => router.replace(ownProfileHref(me) ?? "/centru"),
    [me, router],
  );
  return <Loading label="Se deschide profilul…" />;
}

export const OwnProfileRoute = () => (
  <AppShell>{(me) => <GoToOwn me={me} />}</AppShell>
);
