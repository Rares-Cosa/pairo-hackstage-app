"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../api-client";
import { formatDate } from "../format";
import { Icon } from "../icons";
import { useAsync } from "../use-async";

/** In-app notifications (nothing is emailed). Refreshes every 10 s and when opened. */
export function Bell() {
  const [open, setOpen] = useState(false);
  const { state, reload } = useAsync("notifications", api.notifications);
  useEffect(() => {
    const timer = setInterval(reload, 10_000);
    return () => clearInterval(timer);
  }, [reload]);
  const unread = state.status === "ready" ? state.data.unread : 0;

  const toggle = () => {
    if (!open) reload();
    setOpen(!open);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unread > 0 ? `Notificări: ${unread} necitite` : "Notificări"}
        className="relative inline-flex size-11 items-center justify-center rounded-full hover:bg-muted"
      >
        <Icon name="bell" size={20} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-xs text-primary-foreground">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="appear absolute right-0 z-50 mt-2 w-80 rounded-lg border border-border bg-popover p-2 shadow-lg">
          {state.status === "loading" && <p className="p-4 text-sm text-muted-foreground">Se încarcă…</p>}
          {state.status === "error" && <p className="p-4 text-sm text-destructive-text">{state.error}</p>}
          {state.status === "ready" && state.data.notifications.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">Nicio notificare deocamdată.</p>
          )}
          {state.status === "ready" &&
            state.data.notifications.slice(0, 6).map((n) => (
              <Link
                key={n.id}
                href={n.link}
                onClick={() => {
                  setOpen(false);
                  void api.markRead([n.id]).then(reload);
                }}
                className="flex flex-col gap-1 rounded-md p-3 hover:bg-muted"
              >
                <span className={`text-sm ${n.read ? "text-muted-foreground" : "font-medium text-foreground"}`}>{n.text}</span>
                <span className="text-xs text-muted-foreground">{formatDate(n.createdAt)}</span>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
