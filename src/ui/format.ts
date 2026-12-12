/** One place for Romanian number formats (Intl ro-RO): 1.234 lei · 12,5 % · 01.12.2026. */
const integer = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("ro-RO", { style: "percent", maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("ro-RO", { day: "2-digit", month: "2-digit", year: "numeric" });
const time = new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit" });

const NBSP = " ";

export function formatNumber(value: number): string {
  return integer.format(value);
}

export function formatLei(value: number): string {
  return `${integer.format(value)}${NBSP}lei`;
}

/** Lei with 2 decimals (KPI ratios such as cost per sale). */
export function formatLeiPrecise(value: number): string {
  return `${decimal.format(value)}${NBSP}lei`;
}

/** 0–1 → "12,5 %". */
export function formatPercent(value: number): string {
  return percent.format(value);
}

/** "2026-12-20" or an ISO datetime → "20.12.2026", without the UTC shift of `new Date("YYYY-MM-DD")`. */
export function formatDate(value: string): string {
  const day = /^\d{4}-\d{2}-\d{2}$/.exec(value);
  if (day) {
    const [y, m, d] = value.split("-").map(Number);
    return date.format(new Date(y ?? 0, (m ?? 1) - 1, d ?? 1));
  }
  return date.format(new Date(value));
}

export function formatTime(iso: string): string {
  return time.format(new Date(iso));
}
