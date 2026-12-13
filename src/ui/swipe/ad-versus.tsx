/** "La 1.000 lei: reclamă Meta vs creator" — three rows, the winner of each row gets a check. Ad figures are FICTIONAL. */
import type { Niche } from "@contract/domain";
import { Icon } from "../icons";
import { formatLei, formatNumber } from "../format";
import { NICHE_LABELS } from "../onboarding/labels";
import { COMPARE_BUDGET_LEI, compareWithAd } from "./ad-compare";
import type { CreatorRow } from "./logic";

export const times = (n: number) => `×${n.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}`;

/** One line for the card: how many more people react than to an ad. Hidden when the creator is not ahead. */
export function EngagementVsAd({ row, niche }: { row: CreatorRow; niche: Niche }) {
  const c = compareWithAd(row, niche);
  if (c.engagementTimes < 1.5) return null;
  return <span className="text-sm text-primary-text">{times(c.engagementTimes)} implicare față de o reclamă</span>;
}

type Line = { label: string; ad: number | null; creator: number | null; lower: boolean; format: (n: number) => string };

function Cell({ value, wins, format }: { value: number | null; wins: boolean; format: (n: number) => string }) {
  return (
    <span className={`flex items-center justify-end gap-1 font-mono text-base tabular-nums ${wins ? "font-semibold" : "text-muted-foreground"}`}>
      {wins && <Icon name="check" size={16} />}
      {value === null ? "–" : format(value)}
    </span>
  );
}

export function AdVersus({ row, niche }: { row: CreatorRow; niche: Niche }) {
  const c = compareWithAd(row, niche);
  const first = row.name.split(" ")[0];
  const lines: Line[] = [
    { label: "Vizualizări", ad: c.ad.views, creator: c.creator.views, lower: false, format: formatNumber },
    { label: "Implicați la 1.000 de vizualizări", ad: c.ad.engagedPer1000, creator: c.creator.engagedPer1000, lower: false, format: formatNumber },
    { label: "Cost pe vânzare", ad: c.ad.costPerSale, creator: c.creator.costPerSale, lower: true, format: formatLei },
  ];
  const winner = (l: Line) => (l.ad === null || l.creator === null ? null : (l.lower ? l.creator < l.ad : l.creator > l.ad) ? "creator" : "ad");
  return (
    <section className="flex flex-col gap-3 rounded-md border border-border p-4" aria-label="Reclamă Meta față de creator">
      <h3 className="text-base font-semibold">La {formatLei(COMPARE_BUDGET_LEI)}: reclamă Meta sau {first}</h3>
      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-6 gap-y-2">
        <span />
        <span className="text-right text-sm text-muted-foreground">Reclamă</span>
        <span className="text-right text-sm text-muted-foreground">{first}</span>
        {lines.map((l) => (
          <div key={l.label} className="contents">
            <span className="text-sm">{l.label}</span>
            <Cell value={l.ad} wins={winner(l) === "ad"} format={l.format} />
            <Cell value={l.creator} wins={winner(l) === "creator"} format={l.format} />
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Reclama aduce mai multe afișări; o comunitate mică aduce oameni care reacționează și cumpără. Reclame: media pentru {NICHE_LABELS[niche]}, date fictive (demo). {first}: {row.results.collabs > 0 ? "din colaborările încheiate" : "engagementul din profil, fără colaborări încă"}.
      </p>
    </section>
  );
}
