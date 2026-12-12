import { PrecheckScreen } from "@/ui/screens/precheck-screen";

export default async function PrecheckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PrecheckScreen offerId={id} />;
}
