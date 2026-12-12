import { LegalPage } from "@/ui/legal/legal-page";
import { PRIVACY } from "@/ui/legal/privacy";

export const metadata = { title: "Politica de confidențialitate · Collably" };

export default function Page() {
  return <LegalPage doc={PRIVACY} />;
}
