"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BriefInput, type BriefDraft } from "@contract/domain";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { Icon } from "../icons";
import { AppShell } from "../components/app-shell";
import { Button } from "../components/button";
import { ErrorState, Panel } from "../components/states";
import { BriefFields, missingFields } from "./brief-fields";

/** FICTIONAL example brief for the live demo (one click fills it): the seed's br-01 text. */
const EXAMPLE =
  "Lansăm colecția de iarnă în magazin, sâmbătă, 19 decembrie. Vrem 3 reeluri pe Instagram și TikTok, cu creatori din Botoșani, cu cod de reducere, și un DJ house pentru seara de lansare. Buget total: 3.000 lei.";

export function BriefScreen() {
  return <AppShell>{() => <BriefFlow />}</AppShell>;
}

function BriefFlow() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<BriefDraft | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const read = async () => {
    if (text.trim().length < 10) {
      setError("Scrieți câteva cuvinte despre ce vă trebuie (minimum 10 caractere).");
      return;
    }
    setReading(true);
    setError(null);
    setDraft(null);
    try {
      const result = await api.parseBrief(text.trim());
      setDraft(result.draft);
      setShowMissing(result.missing.length > 0);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setReading(false);
    }
  };

  const save = async () => {
    if (!draft) return;
    const parsed = BriefInput.safeParse(draft);
    if (missingFields(draft).size > 0 || !parsed.success) {
      setShowMissing(true);
      setError("Completați câmpurile marcate, apoi salvați.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const brief = await api.createBrief(parsed.data);
      router.push(`/potriviri/${brief.id}`);
    } catch (failure) {
      setError(errorMessage(failure));
      setSaving(false);
    }
  };

  const missing = draft && showMissing ? missingFields(draft) : new Set<never>();

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Ce vă trebuie?</h1>
      <Panel className="flex flex-col gap-4">
        <label htmlFor="brief-text" className="text-lg font-semibold">
          Descrieți ideea cu cuvintele dumneavoastră
        </label>
        <textarea
          id="brief-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          maxLength={600}
          placeholder="De exemplu: lansăm o colecție nouă, vrem 3 clipuri pe Instagram și un DJ la eveniment, buget 3.000 lei."
          className="rounded-md border border-input bg-card p-4 text-lg"
        />
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={read} busy={reading} busyLabel="Citesc brief-ul…">
            Găsiți potrivirile
          </Button>
          <Button variant="ghost" onClick={() => setText(EXAMPLE)}>
            Folosiți exemplul
          </Button>
        </div>
        {reading && (
          <p role="status" className="appear flex items-center gap-2 text-base text-muted-foreground">
            <Icon name="loader" className="animate-spin" /> Citesc brief-ul… extrag nișa, ce vă trebuie, bugetul și orașul.
          </p>
        )}
      </Panel>
      {error && <ErrorState message={error} />}
      {draft && (
        <Panel className="appear flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold">Am înțeles așa</h2>
            <p className="text-base text-muted-foreground">Verificați și schimbați orice, cu un clic.</p>
          </div>
          <BriefFields draft={draft} missing={missing} onChange={setDraft} />
          <div>
            <Button onClick={save} busy={saving} busyLabel="Se salvează…">
              Salvați și vedeți potrivirile <Icon name="arrow-right" />
            </Button>
          </div>
        </Panel>
      )}
    </div>
  );
}
