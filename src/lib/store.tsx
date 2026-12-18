"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { EMPTY_DATA, type Action, type Data } from "./types";

const CACHE_KEY = "suivi:data";
const PIN_KEY = "suivi:pin";

type Status = "loading" | "ready" | "need-pin" | "error";

type Store = {
  data: Data;
  status: Status;
  error: string | null;
  saving: boolean;
  /** Sends a change to the Sheet; `optimistic` updates the screen right away. */
  act: (a: Action, optimistic?: (d: Data) => Data) => Promise<boolean>;
  setPin: (pin: string) => void;
  reload: () => void;
};

const Ctx = createContext<Store | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY_DATA);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pin, setPinState] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const store = useCallback((d: Data) => {
    setData(d);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(d));
    } catch {}
  }, []);

  // Show the cached copy instantly, then refresh from the Sheet.
  useEffect(() => {
    const savedPin = localStorage.getItem(PIN_KEY) ?? "";
    const cached = localStorage.getItem(CACHE_KEY);
    let hasCache = false;
    if (cached) {
      try {
        // Restoring from localStorage (an external store) after hydration is intended here.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData({ ...EMPTY_DATA, ...(JSON.parse(cached) as Data) });
        setStatus("ready");
        hasCache = true;
      } catch {}
    }
    setPinState(savedPin);
    let alive = true;
    fetch("/api/data", { headers: { "x-pin": savedPin }, cache: "no-store" })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!alive) return;
        if (res.status === 401) {
          setStatus("need-pin");
          return;
        }
        if (json?.ok) {
          store(json.data);
          setStatus("ready");
          setError(null);
        } else {
          setError(json?.error ?? "Impossible de joindre le Sheet");
          if (!hasCache) setStatus("error");
        }
      })
      .catch(() => {
        if (!alive) return;
        setError("Pas de connexion");
        if (!hasCache) setStatus("error");
      });
    return () => {
      alive = false;
    };
  }, [tick, store]);

  const act = useCallback(
    async (a: Action, optimistic?: (d: Data) => Data) => {
      const before = data;
      if (optimistic) setData(optimistic(data));
      setSaving(true);
      try {
        const res = await fetch("/api/data", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-pin": pin ?? "" },
          body: JSON.stringify(a),
        });
        const json = await res.json().catch(() => null);
        if (res.status === 401) {
          setStatus("need-pin");
          setData(before);
          return false;
        }
        if (!json?.ok) {
          setError(json?.error ?? "Enregistrement impossible");
          setData(before);
          return false;
        }
        store(json.data);
        setError(null);
        return true;
      } catch {
        setError("Pas de connexion, rien n'a été enregistré");
        setData(before);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [data, pin, store],
  );

  const setPin = useCallback((p: string) => {
    localStorage.setItem(PIN_KEY, p);
    setStatus("loading");
    setTick((t) => t + 1);
  }, []);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  const value = useMemo(
    () => ({ data, status, error, saving, act, setPin, reload }),
    [data, status, error, saving, act, setPin, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useData must be used inside DataProvider");
  return s;
}

/** Temporary row number for optimistic rows (replaced by the Sheet's reply). */
export const TEMP_ROW = -1;
