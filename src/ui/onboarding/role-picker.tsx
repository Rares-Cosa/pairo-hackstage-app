"use client";
/**
 * "Cine ești?": the 5 roles as cards with their Blender 3D icon (public/onboarding/*.webp), as in Tudor's
 * prototype. A radio group: arrows move, Space/Enter picks. Self-contained (tokens only, no onboarding.css),
 * so the login screen can use it too.
 */
import Image from "next/image";
import { useRef, type KeyboardEvent } from "react";
import { ROLES, type Role } from "@contract/domain";
import { ROLE_LABELS } from "./labels";

/** Creator and event share the coral accent, the others violet (same as the onboarding screens). */
const coral = (role: Role) => role === "creator" || role === "event";

/** `roles` limits the cards (sign-up offers only influencer and business); default: all five. */
export function RolePicker<R extends Role = Role>({
  value,
  onChange,
  label = "Rolul tău",
  roles = ROLES as readonly Role[] as readonly R[],
}: {
  value: R | null;
  onChange: (role: R) => void;
  label?: string;
  roles?: readonly R[];
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + roles.length) % roles.length;
    refs.current[next]?.focus();
    onChange(roles[next] as R);
  };
  return (
    <div role="radiogroup" aria-label={label} className={`grid grid-cols-2 gap-3 ${roles.length > 2 ? "sm:grid-cols-3" : ""}`}>
      {roles.map((role, index) => {
        const on = value === role;
        const edge = on ? (coral(role) ? "border-highlight" : "border-primary") : "border-border hover:border-muted-foreground";
        return (
          <button
            key={role}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (value === null && index === 0) ? 0 : -1}
            onClick={() => onChange(role)}
            onKeyDown={(e) => onKey(e, index)}
            className={`relative flex flex-col items-center gap-2 rounded-lg border-2 bg-card p-4 text-center transition-transform duration-150 ease-out active:scale-98 ${edge}`}
          >
            <Image src={`/onboarding/${role}.webp`} alt="" width={480} height={480} sizes="6rem" className={`size-24 object-contain transition-transform duration-250 ease-out ${on ? "scale-105" : ""}`} />
            <span className="text-base font-semibold">{ROLE_LABELS[role].title}</span>
            <span className="text-sm text-muted-foreground">{ROLE_LABELS[role].line}</span>
            {on && (
              <span aria-hidden="true" className={`absolute top-3 right-3 inline-flex size-6 items-center justify-center rounded-full ${coral(role) ? "bg-highlight" : "bg-primary"} text-primary-foreground`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
