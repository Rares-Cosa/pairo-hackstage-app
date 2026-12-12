import { MatchesScreen } from "@/ui/screens/matches-screen";

export default async function MatchesPage({ params }: { params: Promise<{ briefId: string }> }) {
  const { briefId } = await params;
  return <MatchesScreen briefId={briefId} />;
}
