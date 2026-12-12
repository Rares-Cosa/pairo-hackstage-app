"use client";
/**
 * Full-screen loader: the Collably mark as two clear glass discs (rendered in Blender, 3 s seamless loop) over the
 * page, frosted. The video is rendered on black and composited with `mix-blend-mode: screen`, so black disappears in
 * every browser (Safari included) without an alpha channel.
 * - shows only after `delayMs` (no flash on fast loads); the word above the mark is in the brand colours (crisp
 *   letter edges, the colours blurred into each other inside, fading towards the bottom);
 * - `welcome` (after logging in): the quote replaces the label and lands at 0.9 s, just before the discs "click"
 *   (1.1 s in the loop). The login flow keeps the screen at least `WELCOME_MIN_MS` so the quote can be read;
 * - reduced motion → the still frame, no loop; reduced transparency / no backdrop-filter → opaque background.
 * Assets: public/brand/loader.webm, loader.mp4, loader.png (source: the Blender script in docs/brand/loader.py).
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./loading-screen.module.css";

/** One loop (3 s) + time to finish reading the quote. */
export const WELCOME_MIN_MS = 3_600;

/** Collably's own line (no author: it is ours). Violet = the business disc, coral = the creator disc. */
function WelcomeQuote({ className }: { className: string }) {
  return (
    <p className={className}>
      Acolo unde o <span className={styles.business}>afacere</span> întâlnește un <span className={styles.creator}>creator</span>, apare
      exact ce își dorește <span className={styles.client}>clientul</span>.
    </p>
  );
}

type Props = { label?: string; delayMs?: number; welcome?: boolean; leaving?: boolean };

/**
 * Shows the loader while `loading` is true and removes it by itself: never shorter than `minMs` once shown
 * (welcome: WELCOME_MIN_MS, so the quote can be read), then a 250 ms fade-out. Nobody has to close it.
 * Use: `<LoadingGate loading={state.status === "loading"} />`, or `welcome` right after logging in.
 */
export function LoadingGate({ loading, welcome = false, label, minMs }: { loading: boolean; welcome?: boolean; label?: string; minMs?: number }) {
  const min = minMs ?? (welcome ? WELCOME_MIN_MS : 0);
  const shownAt = useRef<number | null>(null);
  const [gone, setGone] = useState(!loading);
  const [leaving, setLeaving] = useState(false);
  const [wasLoading, setWasLoading] = useState(loading);
  // Loading started again: show at once (state adjusted during render, as React recommends, not in an effect).
  if (loading !== wasLoading) {
    setWasLoading(loading);
    if (loading) {
      setGone(false);
      setLeaving(false);
    }
  }
  useEffect(() => {
    if (loading) {
      shownAt.current ??= Date.now();
      return;
    }
    if (gone) return;
    const wait = Math.max(0, min - (Date.now() - (shownAt.current ?? Date.now())));
    const leave = setTimeout(() => setLeaving(true), wait);
    const off = setTimeout(() => {
      shownAt.current = null;
      setGone(true);
    }, wait + 250);
    return () => {
      clearTimeout(leave);
      clearTimeout(off);
    };
  }, [loading, gone, min]);
  if (gone) return null;
  return <LoadingScreen label={label} welcome={welcome} delayMs={welcome ? 0 : 300} leaving={leaving} />;
}

export function LoadingScreen({ label = "Se încarcă…", delayMs = 300, welcome = false, leaving = false }: Props) {
  const [visible, setVisible] = useState(delayMs === 0);
  const [quoteOn, setQuoteOn] = useState(false);
  useEffect(() => {
    if (delayMs === 0) return;
    const timer = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);
  useEffect(() => {
    if (!visible || !welcome) return;
    const timer = setTimeout(() => setQuoteOn(true), 900);
    return () => clearTimeout(timer);
  }, [visible, welcome]);
  if (!visible) return <span role="status" className={styles.srOnly}>{label}</span>;
  // Glass and mark are siblings, not nested: a backdrop-filter layer isolates its children, so a video inside it could
  // not screen-blend with the page (a dark square showed around the mark). The portal keeps them at body level.
  return createPortal(
    <div role="status" aria-live="polite" aria-label={welcome ? "Intrați în cont" : label} className={leaving ? styles.leaving : undefined}>
      <div className={styles.glass} />
      <p className={styles.word} aria-hidden="true">
        <span>{label.replace(/…$/, "")}</span>
      </p>
      <div className={styles.mark} aria-hidden="true">
        <video className={styles.video} autoPlay muted loop playsInline preload="auto" poster="/brand/loader.png" width={720} height={720}>
          <source src="/brand/loader.webm" type="video/webm" />
          <source src="/brand/loader.mp4" type="video/mp4" />
        </video>
        {/* eslint-disable-next-line @next/next/no-img-element -- static still for reduced motion, same file as the poster */}
        <img className={styles.still} src="/brand/loader.png" alt="" width={720} height={720} />
      </div>
      {welcome && <WelcomeQuote className={`${styles.quote} ${quoteOn ? styles.quoteOn : ""}`} />}
    </div>,
    document.body,
  );
}
