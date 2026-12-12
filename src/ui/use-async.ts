"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { errorMessage } from "./api-error";

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "ready"; data: T };

type Result<T> = { token: string; data?: T; error?: string };

/**
 * Loads data for `key` (reloads when the key changes or on `reload()`); `replace` swaps in fresh data from a mutation.
 * Loading is derived from the key, so no state is set synchronously inside the effect.
 */
export function useAsync<T>(key: string, load: () => Promise<T>) {
  const loadRef = useRef(load);
  useLayoutEffect(() => {
    loadRef.current = load;
  });
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const token = `${key}#${nonce}`;

  useEffect(() => {
    let live = true;
    loadRef.current().then(
      (data) => live && setResult({ token, data }),
      (error: unknown) => live && setResult({ token, error: errorMessage(error) }),
    );
    return () => {
      live = false;
    };
  }, [token]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const current = result?.token === token ? result : null;
  const state: AsyncState<T> = !current
    ? { status: "loading" }
    : current.error !== undefined
      ? { status: "error", error: current.error }
      : { status: "ready", data: current.data as T };

  return {
    state,
    reload,
    replace: (data: T) => setResult({ token, data }),
  };
}
