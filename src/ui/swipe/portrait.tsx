/**
 * A person's or a business's picture. FICTIONAL portraits live in public/demo/portraits/<id>.webp and are listed in
 * PORTRAITS (AI-generated, disclosed in docs/AI-TOOLS.md); without one, a calm monogram in a brand tone.
 */
const PORTRAITS = new Set<string>(["cr-02", "cr-03", "cr-04", "cr-05", "cr-06", "cr-07", "cr-09", "cr-16"]);

/** True when a real (fictional, AI-made) photo exists; without one a layout can use a small monogram instead. */
export const hasPortrait = (id: string) => PORTRAITS.has(id);

const TONES = ["bg-chart-1/25", "bg-chart-2/25", "bg-chart-3/25", "bg-chart-4/25", "bg-chart-5/25"];

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase();

export function Portrait({ id, name, className = "", textClass = "text-2xl" }: { id: string; name: string; className?: string; textClass?: string }) {
  if (PORTRAITS.has(id)) {
    // eslint-disable-next-line @next/next/no-img-element -- local static demo files, already sized; no image optimiser needed
    return <img src={`/demo/portraits/${id}.webp`} alt={name} width={640} height={800} className={`object-cover ${className}`} loading="lazy" decoding="async" />;
  }
  const tone = TONES[[...id].reduce((t, c) => t + c.charCodeAt(0), 0) % TONES.length];
  return (
    <span role="img" aria-label={name} className={`flex items-center justify-center font-semibold text-foreground ${tone} ${textClass} ${className}`}>
      {initials(name)}
    </span>
  );
}
