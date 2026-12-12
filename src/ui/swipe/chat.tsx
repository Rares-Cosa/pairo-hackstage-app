"use client";
/** The chat dock: a round button bottom-right; it opens a glass panel over 3/4 of the screen. Mock mode, fictional replies. */
import { useEffect, useRef, useState } from "react";
import type { Me } from "@contract/api";
import { Icon } from "../icons";
import { formatTime } from "../format";
import { conversationsFor, type ChatSide, type Conversation } from "./chat-logic";
import { businessById, sellerFor, type SellerRole } from "./logic";
import { Portrait } from "./portrait";
import { swipe, useSwipe, type ChatMessage } from "./store";
import styles from "./chat.module.css";

const OPEN_EVENT = "collably:chat";
const SELLERS = ["creator", "artist", "videographer"];

/** Opens the dock on one conversation (from a "Mesaj" button anywhere). */
export function openChat(key?: string): void {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: key ?? null }));
}

function sideOf(me: Me): ChatSide | null {
  if (me.role === "business") return { kind: "business", id: me.profileId && businessById(me.profileId) ? me.profileId : "bz-01" };
  if (SELLERS.includes(me.role)) return { kind: "seller", id: sellerFor(me.role as SellerRole, me.profileId).id };
  return null;
}

/** Demo only: the other side answers once, so the conversation feels alive. */
const DEMO_REPLY = { business: "Mulțumesc! Pot începe de luni.", seller: "Mulțumim! Vă trimitem oferta azi." } as const;

function Thread({ c, side, onBack }: { c: Conversation; side: ChatSide; onBack: () => void }) {
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const mine: ChatMessage["from"] = side.kind;
  const all = [c.opener, ...c.messages];
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [all.length]);
  const send = () => {
    if (!text.trim()) return;
    swipe.send(c.key, mine, text);
    setText("");
    const answered = c.messages.some((m) => m.from !== mine);
    if (!answered) window.setTimeout(() => swipe.send(c.key, mine === "business" ? "seller" : "business", DEMO_REPLY[side.kind]), 1400);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <button type="button" onClick={onBack} aria-label="Înapoi la conversații" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted sm:hidden">
          <Icon name="arrow-left" size={20} />
        </button>
        <Portrait id={c.otherId} name={c.otherName} className="size-10 rounded-full" textClass="text-sm" />
        <span className="text-base font-semibold">{c.otherName}</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4">
        {all.map((m, i) => (
          <div key={`${m.at}-${i}`} className={`${styles.bubble} flex max-w-[80%] flex-col gap-1 rounded-md px-4 py-2 ${m.from === mine ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted"}`}>
            <span className="text-base">{m.text}</span>
            <span className={`text-xs ${m.from === mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{formatTime(m.at)}</span>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        className="flex items-center gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder="Scrieți un mesaj"
          aria-label="Mesaj"
          className="h-11 min-w-0 flex-1 rounded-full border border-border bg-background px-4 text-base outline-none focus:border-primary"
        />
        <button type="submit" aria-label="Trimiteți" disabled={!text.trim()} className="inline-flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50">
          <Icon name="send" size={20} />
        </button>
      </form>
    </div>
  );
}

export function ChatDock({ me }: { me: Me }) {
  const side = sideOf(me);
  const state = useSwipe();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setActive((e as CustomEvent<string | null>).detail);
      setClosing(false);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!side) return null;
  const conversations = conversationsFor(state, side);
  const waiting = conversations.filter((c) => (c.messages.at(-1) ?? c.opener).from !== side.kind).length;
  const current = conversations.find((c) => c.key === active) ?? null;

  function close() {
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 250);
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Mesaje${waiting ? `, ${waiting} noi` : ""}`}
          className={`${styles.launcher} fixed bottom-6 right-6 z-30 inline-flex h-14 items-center gap-3 rounded-full bg-primary px-5 text-primary-foreground`}
        >
          {waiting > 0 && <span aria-hidden="true" className={styles.ring} />}
          <span aria-hidden="true" className="relative inline-flex h-5 w-8">
            <span className={`${styles.dotA} absolute left-0 size-5 rounded-full bg-primary-foreground`} />
            <span className={`${styles.dotB} absolute left-3 size-5 rounded-full bg-highlight`} />
          </span>
          <span className="text-base font-medium">Mesaje</span>
          {waiting > 0 && <span className="rounded-full bg-primary-foreground px-2 font-mono text-sm text-primary tabular-nums">{waiting}</span>}
        </button>
      )}
      {open && !closing && <span aria-hidden="true" className={styles.burst} />}
      {open && (
        <section role="dialog" aria-label="Mesaje" className={`${styles.panel} ${closing ? styles.closing : ""}`}>
          <header className={`${styles.head} flex items-center gap-3 border-b border-border px-5 py-3`}>
            <span aria-hidden="true" className="relative inline-flex h-5 w-8">
              <span className="absolute left-0 size-5 rounded-full bg-primary" />
              <span className="absolute left-3 size-5 rounded-full bg-highlight opacity-90" />
            </span>
            <h2 className="flex-1 text-lg font-semibold">Mesaje</h2>
            <button type="button" onClick={close} aria-label="Închideți mesajele" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted">
              <Icon name="chevron-down" size={20} />
            </button>
          </header>
          <div className={styles.body}>
            <ul className={`${styles.cascade} ${current ? "hidden sm:flex" : "flex"} min-h-0 flex-col overflow-y-auto border-r border-border p-2`}>
              {conversations.length === 0 && <li className="p-4 text-base text-muted-foreground">Nicio conversație încă.</li>}
              {conversations.map((c) => {
                const last = c.messages.at(-1) ?? c.opener;
                return (
                  <li key={c.key}>
                    <button
                      type="button"
                      onClick={() => setActive(c.key)}
                      className={`flex w-full items-center gap-3 rounded-md p-3 text-left ${c.key === active ? styles.active : "hover:bg-muted"}`}
                    >
                      <Portrait id={c.otherId} name={c.otherName} className="size-11 shrink-0 rounded-full" textClass="text-sm" />
                      <span className="flex min-w-0 flex-col">
                        <span className="text-base font-semibold">{c.otherName}</span>
                        <span className="truncate text-sm text-muted-foreground">{last.text}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {current ? (
              <Thread key={current.key} c={current} side={side} onBack={() => setActive(null)} />
            ) : (
              <div className="hidden items-center justify-center p-8 text-base text-muted-foreground sm:flex">Alegeți o conversație.</div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
