import { CreatorProfileRoute } from "@/ui/profile/pages";

export const metadata = { title: "Profil creator · Collably" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CreatorProfileRoute id={id} />;
}
