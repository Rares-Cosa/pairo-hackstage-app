import { LegalPage } from "@/ui/legal/legal-page";
import { TERMS } from "@/ui/legal/terms";

export const metadata = { title: "Termeni și condiții · Collably" };

export default function Page() {
  return <LegalPage doc={TERMS} />;
}
