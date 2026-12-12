import { CampaignScreen } from "@/ui/screens/campaign-screen";

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CampaignScreen campaignId={id} />;
}
