"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { PASSWORD_MIN, SIGNUP_ROLES, type Me, type SignupRole } from "@contract/api";
import type { Role } from "@contract/domain";
import { api } from "../api-client";
import { ApiClientError, errorMessage } from "../api-error";
import { DEMO_ACCOUNTS, type DemoAccount } from "../demo-accounts";
import { Icon } from "../icons";
import { Button } from "../components/button";
import { ErrorState } from "../components/states";
import { BrandMark } from "../components/brand-mark";

/** Sign-up offers only these two; the other roles live in the demo seed. */
const SIGNUP_LABEL: Record<SignupRole, { title: string; line: string }> = {
  creator: { title: "Influencer", line: "Creați conținut și vreți colaborări plătite" },
  business: { title: "Business", line: "Căutați influenceri pentru firma dumneavoastră" },
};

type Mode = "signin" | "signup";
type FieldErrors = { email?: string; password?: string };

const homeFor = (role: Role) => (role === "business" ? "/afacere" : "/oferte");

/** `/intra`: sign in with email + password, or create an account (influencer or business) → the questionnaire. */
export function LoginScreen({ initialRole }: { initialRole?: SignupRole } = {}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialRole ? "signup" : "signin");
  const [role, setRole] = useState<SignupRole>(initialRole ?? "creator");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const enter = async (key: string, attempt: () => Promise<Me>) => {
    setBusy(key);
    setError(null);
    try {
      const me = await attempt();
      router.push(me.profileId ? homeFor(me.role) : `/onboarding?rol=${me.role}`);
    } catch (failure) {
      // An email that already has an account: switch to sign-in and keep what was typed.
      if (failure instanceof ApiClientError && failure.code === "email_taken") setMode("signin");
      setError(errorMessage(failure));
      setBusy(null);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setFieldErrors({});
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const address = email.trim();
    const problems: FieldErrors = {
      email: /^\S+@\S+\.\S+$/.test(address) ? undefined : "Introduceți o adresă de email, de exemplu nume@firma.ro.",
      password: passwordProblem(mode, password),
    };
    setFieldErrors(problems);
    if (problems.email || problems.password) return;
    void enter("form", () => (mode === "signup" ? api.register(address, password, role) : api.signIn(address, password)));
  };

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-6xl items-center gap-12 px-4 py-12 md:grid-cols-2 md:px-8">
      <section className="flex flex-col gap-4">
        <BrandMark />
        <h1 className="text-2xl font-semibold text-balance">Influencerii potriviți pentru afacerea dumneavoastră, în câteva secunde.</h1>
        <p className="text-lg text-muted-foreground">
          Scrieți ce vă trebuie. Collably găsește influencerii potriviți, explică de ce și negociază oferta pentru dumneavoastră.
        </p>
      </section>

      <section className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6">
        <div role="tablist" aria-label="Alegeți" className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
          {(["signin", "signup"] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              onClick={() => switchMode(item)}
              className={`h-11 rounded-full text-base font-medium ${mode === item ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {item === "signin" ? "Intră în cont" : "Cont nou"}
            </button>
          ))}
        </div>

        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <fieldset className="flex flex-col gap-2">
              <legend className="pb-2 text-sm font-medium">Sunteți</legend>
              <div className="grid grid-cols-2 gap-2">
                {SIGNUP_ROLES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={role === item}
                    onClick={() => setRole(item)}
                    className={`flex flex-col items-start gap-1 rounded-md border p-4 text-left ${role === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}
                  >
                    <span className="text-base font-semibold">{SIGNUP_LABEL[item].title}</span>
                    <span className={`text-sm ${role === item ? "text-primary-foreground" : "text-muted-foreground"}`}>{SIGNUP_LABEL[item].line}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <Field id="email" label="Email" error={fieldErrors.email}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={fieldErrors.email !== undefined}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className="h-11 rounded-md border border-input bg-card px-4 text-base"
              placeholder="nume@firma.ro"
            />
          </Field>

          <Field id="password" label="Parolă" error={fieldErrors.password} hint={mode === "signup" ? `Cel puțin ${PASSWORD_MIN} caractere.` : undefined}>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={fieldErrors.password !== undefined}
                aria-describedby={fieldErrors.password ? "password-error" : mode === "signup" ? "password-hint" : undefined}
                className="h-11 w-full rounded-md border border-input bg-card pr-24 pl-4 text-base"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((shown) => !shown)}
                className="absolute top-0 right-0 h-11 px-4 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                {showPassword ? "Ascunde" : "Arată"}
              </button>
            </div>
          </Field>

          <Button type="submit" busy={busy === "form"} busyLabel={mode === "signup" ? "Se creează contul…" : "Se intră…"}>
            {mode === "signup" ? "Creați contul" : "Intrați în cont"}
          </Button>
          {mode === "signup" && (
            <p className="text-sm text-muted-foreground">
              Urmează câteva întrebări despre {role === "creator" ? "conținutul și audiența dumneavoastră" : "firma dumneavoastră"}, din clicuri, sub un minut.
            </p>
          )}
        </form>
        {error && <ErrorState message={error} />}

        <div className="flex flex-col gap-4 border-t border-border pt-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">Conturi demo</h2>
            <p className="text-sm text-muted-foreground">Un clic, fără parolă, cu date fictive.</p>
          </div>
          <ul className="flex flex-col gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <DemoButton
                  account={account}
                  busy={busy === account.email}
                  disabled={busy !== null}
                  onClick={() => void enter(account.email, () => api.login(account.email, account.role))}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function passwordProblem(mode: Mode, password: string): string | undefined {
  if (mode === "signin") return password ? undefined : "Introduceți parola.";
  return password.length >= PASSWORD_MIN ? undefined : `Parola trebuie să aibă cel puțin ${PASSWORD_MIN} caractere.`;
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <span id={`${id}-error`} className="flex items-center gap-1 text-sm text-destructive-text">
          <Icon name="circle-alert" /> {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

function DemoButton({ account, busy, disabled, onClick }: { account: DemoAccount; busy: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-4 rounded-md border border-border p-4 text-left transition-transform duration-150 hover:bg-muted active:scale-98 disabled:opacity-60"
    >
      <span className="flex flex-1 flex-col">
        <span className="text-base font-semibold">{account.label}</span>
        <span className="text-sm text-muted-foreground">{account.detail}</span>
      </span>
      <Icon name={busy ? "loader" : "arrow-right"} size={20} className={busy ? "animate-spin" : ""} />
    </button>
  );
}
