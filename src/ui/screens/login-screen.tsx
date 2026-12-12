"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { PASSWORD_MIN, SIGNUP_ROLES, type Me, type SignupRole } from "@contract/api";
import { api } from "../api-client";
import { ApiClientError, errorMessage } from "../api-error";
import { Icon } from "../icons";
import { Button } from "../components/button";
import { ErrorState } from "../components/states";
import { BrandMark } from "../components/brand-mark";
import { LoadingScreen, WELCOME_MIN_MS } from "../components/loading-screen";
import { demoRoleFor, isDemoEmail } from "../demo-accounts";
import { RolePicker } from "../onboarding/role-picker";

type Mode = "signin" | "signup";
type FieldErrors = { email?: string; password?: string };

/** Every role lands on the command centre (M7); it renders the right home per role. */
const HOME = "/centru";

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
  const [welcome, setWelcome] = useState(false);

  const enter = async (key: string, attempt: () => Promise<Me>) => {
    setBusy(key);
    setError(null);
    try {
      const me = await attempt();
      const next = me.profileId ? HOME : `/onboarding?rol=${me.role}`;
      // Entering the account: the loader with the quote, long enough to read it, while the next page loads.
      router.prefetch(next);
      setWelcome(true);
      setTimeout(() => router.push(next), WELCOME_MIN_MS);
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
      // Demo addresses open without a password, exactly as on the api (signin only; sign-up refuses them).
      password: mode === "signin" && isDemoEmail(address) ? undefined : passwordProblem(mode, password),
    };
    setFieldErrors(problems);
    if (problems.email || problems.password) return;
    if (mode === "signin" && isDemoEmail(address)) return void enter("form", () => api.login(address.toLowerCase(), demoRoleFor(address)));
    void enter("form", () => (mode === "signup" ? api.register(address, password, role) : api.signIn(address, password)));
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 md:px-8">
      {welcome && <LoadingScreen welcome delayMs={0} label="Intrați în cont…" />}
      <header className="flex min-h-16 items-center py-2">
        <Link href="/" aria-label="Collably, pagina principală">
          <BrandMark />
        </Link>
      </header>
      <main className="grid flex-1 items-center gap-12 pt-4 pb-12 md:grid-cols-2">
        <section className="flex flex-col gap-4">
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
                <RolePicker roles={SIGNUP_ROLES} value={role} onChange={setRole} label="Sunteți" />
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
            <p className="text-sm text-muted-foreground">
              Continuând, sunteți de acord cu{" "}
              <Link href="/termeni" className="underline underline-offset-4 hover:text-foreground">Termenii și condițiile</Link> și confirmați că ați citit{" "}
              <Link href="/confidentialitate" className="underline underline-offset-4 hover:text-foreground">Politica de confidențialitate</Link>.
            </p>
            {mode === "signup" && (
              <p className="text-sm text-muted-foreground">
                Urmează câteva întrebări despre {role === "creator" ? "conținutul și audiența dumneavoastră" : "firma dumneavoastră"}, din clicuri, sub un minut.
              </p>
            )}
          </form>
          {error && <ErrorState message={error} />}

        </section>
      </main>
    </div>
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
