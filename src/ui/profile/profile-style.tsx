"use client";
/**
 * M6 on the creator's profile: what the clips look like (palette, tone, kind of content, in the creator's words) and,
 * for the demo business only, how well that style fits its brand. Palette hex values are data, not design tokens.
 */
import type { StyleFit } from "@contract/style";
import { Chip } from "../swipe/parts";
import { Icon } from "../icons";
import { ProfileSection } from "./profile-parts";
import type { CreatorStyle } from "./profile-data";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function FitBox({ fit, businessName }: { fit: StyleFit; businessName: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-md bg-primary/5 p-4">
      <p className="flex flex-wrap items-baseline gap-x-2 text-base">
        <span className="font-mono text-2xl font-semibold tabular-nums text-primary-text">{fit.score}%</span>
        <span>potrivire de stil cu {businessName}</span>
      </p>
      <ul className="flex flex-col gap-1">
        {fit.reasons.map((r) => (
          <li key={r} className="flex items-start gap-2 text-base">
            <Icon name="check" size={20} className="text-success-text" /> {r}
          </li>
        ))}
        {fit.risk && (
          <li className="flex items-start gap-2 text-base">
            <Icon name="circle-alert" size={20} className="text-warning-text" /> {fit.risk}
          </li>
        )}
      </ul>
    </div>
  );
}

export function StyleSection({ style, fit, businessName }: { style: CreatorStyle; fit: StyleFit | null; businessName: string | null }) {
  return (
    <ProfileSection title="Cum arată clipurile">
      {fit && businessName && <FitBox fit={fit} businessName={businessName} />}
      {style.palette.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="flex -space-x-2" role="img" aria-label={`Paleta de culori: ${style.palette.join(", ")}`}>
            {style.palette.map((hex) => (
              <span key={hex} className="size-8 rounded-full border-2 border-card transition-transform duration-150 ease-out motion-safe:hover:-translate-y-1" style={{ backgroundColor: hex }} />
            ))}
          </span>
          <span className="text-sm text-muted-foreground">culorile din clipuri</span>
        </div>
      )}
      {style.toneWords.length > 0 && (
        <div className="flex flex-wrap gap-2">{style.toneWords.map((w) => <Chip key={w}>{w}</Chip>)}</div>
      )}
      {style.content.length > 0 && <p className="text-base text-muted-foreground">{capitalize(style.content.join(" · "))}</p>}
      {style.description && <blockquote className="text-base">„{style.description}”</blockquote>}
    </ProfileSection>
  );
}
