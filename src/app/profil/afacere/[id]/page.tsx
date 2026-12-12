import { BusinessProfileRoute } from "@/ui/profile/pages";

export const metadata = { title: "Profil firmă · Collably" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BusinessProfileRoute id={id} />;
}
