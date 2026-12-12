import { LegalPage } from "@/ui/legal/legal-page";
import { PRIVACY } from "@/ui/legal/privacy";

export const metadata = { title: "Politica de confidențialitate · Pairo" };

export default function Page() {
  return <LegalPage doc={PRIVACY} />;
}
