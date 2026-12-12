"use client";
/** Sign-up inside onboarding ("Cine ești?"): influencer or business on the 3D cards, then email + password. */
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PASSWORD_MIN, SIGNUP_ROLES, type Me, type SignupRole } from "@contract/api";
import type { Role } from "@contract/domain";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { RolePicker } from "./role-picker";
import { AlertIcon, Button } from "./parts";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INPUT = "h-12 rounded-full border border-input bg-background px-5 text-base";

export function Signup({ initialRole, onSignedIn }: { initialRole: Role | null; onSignedIn: (me: Me) => void }) {
  const [role, setRole] = useState<SignupRole | null>(SIGNUP_ROLES.find((r) => r === initialRole) ?? null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!role) return setError("Alege mai întâi: influencer sau business.");
    if (!EMAIL.test(email.trim())) return setError("Scrie un email valid, de exemplu nume@exemplu.ro.");
    if (password.length < PASSWORD_MIN) return setError(`Parola trebuie să aibă cel puțin ${PASSWORD_MIN} caractere.`);
    setError(null);
    setState("loading");
    try {
      onSignedIn(await api.register(email.trim().toLowerCase(), password, role));
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  };

  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); void submit(); }} noValidate className="flex flex-col gap-6">
      <div>
        <p className="ob-label">Cont nou</p>
        <h1 className="ob-headline mt-3 text-2xl">Cine ești?</h1>
        <p className="mt-3 text-base text-muted-foreground">Alege cum intri. Întrebările de după sunt pe măsura rolului tău.</p>
      </div>
      <RolePicker roles={SIGNUP_ROLES} value={role} onChange={(r) => { setRole(r); setError(null); }} />
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Emailul tău</span>
        <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nume@exemplu.ro" className={INPUT} />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Parola</span>
        <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={INPUT} />
        <span className="text-sm text-muted-foreground">Cel puțin {PASSWORD_MIN} caractere.</span>
      </label>
      {error && (
        <p role="alert" className="flex items-center gap-2 text-sm text-destructive-text">
          <AlertIcon /> {error}
        </p>
      )}
      <Button onClick={() => void submit()} variant={role === "creator" ? "coral" : "violet"} state={state}>
        Creează contul →
      </Button>
      <p className="text-sm text-muted-foreground">
        Ai deja cont?{" "}
        <Link href="/intra" className="underline underline-offset-4 hover:text-foreground">
          Intră în cont
        </Link>
      </p>
    </form>
  );
}
