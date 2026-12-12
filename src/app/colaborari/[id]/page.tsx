import { CollabScreen } from "@/ui/screens/collab-screen";

export default async function CollabPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CollabScreen offerId={id} />;
}
