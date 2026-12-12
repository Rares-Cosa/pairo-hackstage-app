import { OfferScreen } from "@/ui/screens/offer-screen";

export default async function OfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OfferScreen offerId={id} />;
}
