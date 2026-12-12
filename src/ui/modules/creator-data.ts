/** M7 for a creator, FICTIONAL. A new account (no seed profile) sees the demo creator cr-02, labelled as such. */
import { formatLei } from "../format";
import { load } from "../mock-store";
import { BUSINESS, CREATORS } from "../mock";
import type { QA } from "./assistant";
import type { AgentNote, TodayAction } from "./types";


export function creatorProfile(profileId: string | null) {
  const own = CREATORS.find((c) => c.id === profileId);
  return { creator: own ?? CREATORS.find((c) => c.id === "cr-02") ?? CREATORS[0], isDemo: !own };
}

export function creatorData(profileId: string | null) {
  const { creator, isDemo } = creatorProfile(profileId);
  const offers = load().offers.filter((o) => o.creatorId === creator?.id);
  const earned = offers.filter((o) => o.status === "released").reduce((t, o) => t + o.amount, 0);

  const today: TodayAction[] = [];
  const sent = offers.find((o) => o.status === "sent");
  if (sent) today.push({ id: "reply", title: `Ofertă nouă: ${formatLei(sent.amount)}`, why: "Acceptați sau refuzați; agentul vostru a negociat deja.", href: `/oferte/${sent.id}`, cta: "Deschideți oferta" });
  const toPost = offers.find((o) => o.status === "paid_held" || o.status === "revision_requested");
  if (toPost) today.push({ id: "precheck", title: "Verificați clipul înainte de postare", why: "Banii sunt ținuți; verificarea arată ce lipsește din brief.", href: `/oferte/${toPost.id}/verificare`, cta: "Încărcați clipul" });
  today.push({ id: "limits", title: "Setați limitele agentului", why: "Prețul minim și reducerea maximă pe care le poate accepta.", href: "/centru/agenti", cta: "Deschideți limitele" });

  const feed: AgentNote[] = [
    { agent: "Potriviri", text: `Profilul apare în căutările firmelor din ${creator?.location.city ?? "orașul vostru"} pentru ${creator?.niches.length ?? 0} nișe.` },
    { agent: "Negociere", text: sent ? `Agentul a negociat ${formatLei(sent.amount)} cu ${BUSINESS.name}.` : "Nicio negociere deschisă acum." },
    { agent: "Plăți (doar reguli)", text: earned ? `${formatLei(earned)} eliberați după livrare.` : "Nicio plată eliberată încă." },
  ];

  const assistant: QA[] = [
    { question: "Cât am câștigat?", keywords: ["castig", "bani", "plata"], answer: `${formatLei(earned)} din ofertele eliberate. Comisionul îl plătește firma, nu voi.` },
    { question: "Cum îmi cresc scorul?", keywords: ["scor", "creste", "potriviri"], answer: "Engagementul cântărește cel mai mult (30 din 100), apoi nișa (20). Un profil de stil completat adaugă până la 15." },
    { question: "Ce preț să cer?", keywords: ["pret", "tarif", "cer"], answer: "În România: nano 300–750 lei, micro 750–2.250 lei pe postare; cu drepturi de folosire în reclame, +30–50 %." },
  ];
  return { creator, isDemo, today, feed, assistant };
}
