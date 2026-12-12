"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ROLES, type Role } from "@contract/domain";
import { api } from "../api-client";
import { errorMessage } from "../api-error";
import { DEMO_ACCOUNTS, type DemoAccount } from "../demo-accounts";
import { Icon } from "../icons";
import { Button } from "../components/button";
import { ErrorState } from "../components/states";
import { BrandMark } from "../components/brand-mark";

const ROLE_LABEL: Record<Role, string> = {
  business: "Firmă",
  creator: "Creator",
  artist: "Artist",
  videographer: "Videograf",
  event: "Eveniment",
};

/** Every role lands on the command centre (M7); it renders the right home per role. */
const HOME = "/centru";

export function LoginScreen({ initialRole }: { initialRole?: Role } = {}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>(initialRole ?? "business");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  const enter = async (loginEmail: string, loginRole: Role, key: string) => {
    setBusy(key);
    setError(null);
    try {
      const me = await api.login(loginEmail, loginRole);
      router.push(me.profileId ? HOME : `/onboarding?rol=${loginRole}`);
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(null);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setEmailError("Introduceți o adresă de email, de exemplu nume@firma.ro.");
      return;
    }
    setEmailError(null);
    void enter(email.trim(), role, "form");
  };

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-6xl items-center gap-12 px-4 py-12 md:grid-cols-2 md:px-8">
      <section className="flex flex-col gap-4">
        <BrandMark />
        <h1 className="text-2xl font-semibold text-balance">Creatorii potriviți pentru afacerea dumneavoastră, în câteva secunde.</h1>
        <p className="text-lg text-muted-foreground">
          Scrieți ce vă trebuie. Collably găsește creatorii, artiștii și videografii potriviți, explică de ce și negociază oferta pentru dumneavoastră.
        </p>
      </section>

      <section className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Conturi demo</h2>
          <p className="text-base text-muted-foreground">Un clic și sunteți în aplicație, cu date fictive.</p>
        </div>
        <ul className="flex flex-col gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.email}>
              <DemoButton account={account} busy={busy === account.email} disabled={busy !== null} onClick={() => void enter(account.email, account.role, account.email)} />
            </li>
          ))}
        </ul>

        <form noValidate onSubmit={submit} className="flex flex-col gap-4 border-t border-border pt-6">
          <h2 className="text-lg font-semibold">Sau intrați cu emailul, fără parolă</h2>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={emailError !== null}
              aria-describedby={emailError ? "email-error" : undefined}
              className="h-11 rounded-md border border-input bg-card px-4 text-base"
              placeholder="nume@firma.ro"
            />
            {emailError && (
              <span id="email-error" className="flex items-center gap-1 text-sm text-destructive-text">
                <Icon name="circle-alert" /> {emailError}
              </span>
            )}
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="pb-2 text-sm font-medium">Sunteți</legend>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={role === item}
                  onClick={() => setRole(item)}
                  className={`h-11 rounded-full border px-4 text-base ${role === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}
                >
                  {ROLE_LABEL[item]}
                </button>
              ))}
            </div>
          </fieldset>
          <Button type="submit" busy={busy === "form"} busyLabel="Se intră…">
            Intrați în cont
          </Button>
        </form>
        {error && <ErrorState message={error} />}
      </section>
    </main>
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
