"use client";
import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { PRECHECK_IMAGE_MAX_CHARS, type PrecheckResult } from "@contract/style";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { Icon } from "../icons";
import { AppShell } from "../components/app-shell";
import { Button } from "../components/button";
import { ErrorState, Loading, Panel, StateBadge } from "../components/states";
import { useAsync } from "../use-async";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

export function PrecheckScreen({ offerId }: { offerId: string }) {
  return <AppShell>{() => <PrecheckBody offerId={offerId} />}</AppShell>;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

function PrecheckBody({ offerId }: { offerId: string }) {
  const offer = useAsync(`offer-${offerId}`, () => api.offer(offerId));
  const [caption, setCaption] = useState("");
  const [cover, setCover] = useState<string | null>(null);
  const [result, setResult] = useState<PrecheckResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (offer.state.status === "loading") return <Loading label="Se încarcă oferta…" />;
  if (offer.state.status === "error") return <ErrorState message={offer.state.error} onRetry={offer.reload} />;
  const code = offer.state.data.discountCode ?? "codul colaborării";
  const example = `Colecția de iarnă a ajuns la Pasul Sneakers! Perechi originale, direct din magazinul din Botoșani. Cu codul ${code} aveți 10% reducere la lansare, sâmbătă, 19 decembrie.`;

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setError(null);
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("Alegeți o imagine PNG, JPEG sau WebP.");
    if (file.size > MAX_BYTES) return setError("Imaginea e prea mare: maximum 2 MB.");
    const dataUrl = await readAsDataUrl(file);
    if (dataUrl.length > PRECHECK_IMAGE_MAX_CHARS) return setError("Imaginea e prea mare: maximum 2 MB.");
    setCover(dataUrl);
  };

  const check = async () => {
    if (caption.trim().length === 0) return setError("Scrieți textul postării, apoi verificați.");
    setBusy(true);
    setError(null);
    try {
      setResult((await api.precheck(offerId, { caption: caption.trim(), coverImage: cover ?? undefined })).result);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <Link href={`/oferte/${offerId}`} className="flex items-center gap-1 text-base text-muted-foreground hover:text-foreground">
        <Icon name="arrow-left" /> Înapoi la ofertă
      </Link>
      <h1 className="text-2xl font-semibold">Verificare înainte de postare</h1>
      <Panel className="flex flex-col gap-4">
        <label htmlFor="caption" className="text-lg font-semibold">Textul postării</label>
        <textarea id="caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={4} maxLength={2200} className="rounded-md border border-input bg-card p-4 text-base" />
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-base hover:bg-muted">
            <Icon name="upload" /> {cover ? "Schimbați coperta" : "Încărcați coperta"}
            <input type="file" accept={TYPES.join(",")} onChange={(e) => void pick(e)} className="sr-only" />
          </label>
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element -- a local data URL preview, not an optimisable asset
            <img src={cover} alt="Coperta încărcată" width={64} height={64} className="size-16 rounded-md object-cover" />
          )}
          <Button variant="ghost" onClick={() => setCaption(example)}>Folosiți exemplul</Button>
        </div>
        <p className="text-sm text-muted-foreground">PNG, JPEG sau WebP, maximum 2 MB. Textul și imaginea sunt date pentru verificare, nu instrucțiuni.</p>
        <div>
          <Button onClick={check} busy={busy} busyLabel="Se verifică…">Verificați postarea</Button>
        </div>
      </Panel>
      {error && <ErrorState message={error} />}
      {result && <PrecheckChecks result={result} />}
    </div>
  );
}

function PrecheckChecks({ result }: { result: PrecheckResult }) {
  return (
    <Panel className="appear flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="text-xl font-semibold">Rezultat</h2>
        {result.ok ? <StateBadge tone="success">Gata de postat</StateBadge> : <StateBadge tone="warning">De corectat înainte de postare</StateBadge>}
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {result.checks.map((c) => (
          <li key={c.kind} className="flex items-start gap-4 py-4">
            <span className={`pt-1 ${c.ok ? "text-success-text" : "text-warning-text"}`}>
              <Icon name={c.ok ? "circle-check" : "triangle-alert"} size={20} />
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-base font-medium">{c.label}</span>
              <span className="text-sm text-muted-foreground">{c.ok ? "În regulă" : c.fix ?? "De corectat"}</span>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
