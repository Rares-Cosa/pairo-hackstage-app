"use client";
/** Sign-up inside onboarding ("Cine ești?"): pick the role on the 3D cards, give the email, no password. */
import { useState, type FormEvent } from "react";
import type { Me } from "@contract/api";
import type { Role } from "@contract/domain";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { RolePicker } from "./role-picker";
import { AlertIcon, Button } from "./parts";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Signup({ initialRole, onSignedIn }: { initialRole: Role | null; onSignedIn: (me: Me) => void }) {
  const [role, setRole] = useState<Role | null>(initialRole);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!role) return setError("Alege mai întâi rolul.");
    if (!EMAIL.test(email.trim())) return setError("Scrie un email valid, de exemplu nume@exemplu.ro.");
    setError(null);
    setState("loading");
    try {
      onSignedIn(await api.login(email.trim().toLowerCase(), role));
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  };

  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); void submit(); }} noValidate className="flex flex-col gap-6">
      <div>
        <p className="ob-label">Cont nou · fără parolă</p>
        <h1 className="ob-headline mt-3 text-2xl">Cine ești?</h1>
        <p className="mt-3 text-base text-muted-foreground">Alege cum intri. Întrebările de după sunt pe măsura rolului tău.</p>
      </div>
      <RolePicker value={role} onChange={(r) => { setRole(r); setError(null); }} />
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Emailul tău</span>
        <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nume@exemplu.ro" aria-invalid={error !== null && role !== null} className="h-12 rounded-full border border-input bg-background px-5 text-base" />
      </label>
      {error && (
        <p role="alert" className="flex items-center gap-2 text-sm text-destructive-text">
          <AlertIcon /> {error}
        </p>
      )}
      <Button onClick={() => void submit()} variant={role === "creator" || role === "event" ? "coral" : "violet"} state={state}>
        Intră și începe →
      </Button>
    </form>
  );
}
