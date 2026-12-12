import { COOKIES } from "@/ui/legal/cookies";
import { LegalPage } from "@/ui/legal/legal-page";

export const metadata = { title: "Politica de cookie-uri · Pairo" };

export default function Page() {
  return <LegalPage doc={COOKIES} />;
}
