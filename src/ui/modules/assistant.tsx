"use client";
/** M7 assistant on mocks: answers from the account's own data, by rules (no AI in demo mode); said out loud. */
import { useState, type FormEvent } from "react";
import { Button } from "../components/button";
import { Panel } from "../components/states";
import { fold } from "../onboarding/cities";
import { SectionTitle } from "./parts";

export type QA = { question: string; keywords: string[]; answer: string };

export function Assistant({ items }: { items: QA[] }) {
  const [log, setLog] = useState<{ q: string; a: string }[]>([]);
  const [text, setText] = useState("");

  const ask = (question: string) => {
    const words = fold(question);
    const hit = items.find((i) => i.question === question) ?? items.find((i) => i.keywords.some((k) => words.includes(fold(k))));
    const answer = hit?.answer ?? "În demo răspund doar la întrebările de mai sus, din datele contului.";
    setLog((l) => [...l, { q: question, a: answer }].slice(-4));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) ask(text.trim());
    setText("");
  };

  return (
    <Panel className="flex flex-col gap-4">
      <SectionTitle featureId="m7">Asistent</SectionTitle>
      <div className="flex flex-wrap gap-2">
        {items.map((i) => (
          <button key={i.question} type="button" onClick={() => ask(i.question)} className="rounded-full border border-border px-3 py-2 text-sm hover:bg-muted">
            {i.question}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="flex flex-col gap-3">
        {log.map((m, n) => (
          <div key={n} className="flex flex-col gap-1">
            <p className="self-end rounded-md bg-muted px-3 py-2 text-sm">{m.q}</p>
            <p className="text-base">{m.a}</p>
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <label className="sr-only" htmlFor="assistant-q">Întrebarea</label>
        <input id="assistant-q" value={text} onChange={(e) => setText(e.target.value)} placeholder="Întrebați ceva despre cont" className="h-11 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-base" />
        <Button type="submit" variant="secondary">Întrebați</Button>
      </form>
      <p className="text-sm text-muted-foreground">Demo: răspunsurile vin din datele contului, după reguli, fără AI.</p>
    </Panel>
  );
}
