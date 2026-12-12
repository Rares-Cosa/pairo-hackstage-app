"use client";
/** Client entry points for the public profiles (AppShell takes a render prop). Any signed-in role may look. */
import { AppShell } from "../components/app-shell";
import { BusinessProfileScreen, CreatorProfileScreen } from "./profile-screen";

export const CreatorProfileRoute = ({ id }: { id: string }) => <AppShell>{(me) => <CreatorProfileScreen me={me} creatorId={id} />}</AppShell>;
export const BusinessProfileRoute = ({ id }: { id: string }) => <AppShell>{(me) => <BusinessProfileScreen me={me} businessId={id} />}</AppShell>;
