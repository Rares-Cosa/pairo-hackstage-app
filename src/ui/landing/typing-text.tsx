"use client";

import { useEffect, useState } from "react";

const CHAR_MS = 35;
const PAUSE_MS = 3000;

/**
 * Types `text` letter by letter with a blinking cursor, pauses, then starts again (Tudor's landing).
 * The full text sits invisibly underneath, so the card keeps its height. Reduced motion: the whole text, no cursor.
 */
export function TypingText({ text }: { text: string }) {
  const [shown, setShown] = useState(text.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      count = count >= text.length ? 0 : count + 1;
      setShown(count);
      timer = setTimeout(step, count >= text.length ? PAUSE_MS : CHAR_MS);
    };
    timer = setTimeout(step, CHAR_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <span className="grid">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {text}▍
      </span>
      <span className="landing-typing col-start-1 row-start-1">
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">{text.slice(0, shown)}</span>
      </span>
    </span>
  );
}
