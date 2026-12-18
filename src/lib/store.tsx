"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { EMPTY_DATA, type Action, type Data } from "./types";

const CACHE_KEY = "suivi:data";
const CONFIG_KEY = "suivi:config";

/** Where the Google Apps Script lives, and the secret key it expects. Kept on the phone only. */
export type Config = { url: string; key: string };

type Status = "loading" | "ready" | "need-setup" | "error";

function readConfig(): Config | null {
  // A setup link (…/?url=…&key=…) fills the config once, then is removed from the address bar.
  const q = new URLSearchParams(window.location.search);
  if (q.get("url") && q.get("key")) {
    const c = { url: q.get("url")!.trim(), key: q.get("key")!.trim() };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    return c;
  }
  try {
    const c = JSON.parse(localStorage.getItem(CONFIG_KEY) ?? "null") as Config | null;
    return c?.url && c?.key ? c : null;
  } catch {
    return null;
  }
}

const DENIED = "Accès refusé";

async function call(cfg: Config, action?: Action): Promise<{ ok: boolean; data?: Data; error?: string }> {
  const res = action
    ? await fetch(cfg.url, {
        method: "POST",
        // text/plain keeps this a "simple" request: Apps Script cannot answer CORS preflights.
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ...action, token: cfg.key }),
      })
    : await fetch(`${cfg.url}${cfg.url.includes("?") ? "&" : "?"}token=${encodeURIComponent(cfg.key)}`, { cache: "no-store" });
  return res.json();
}

type Store = {
  data: Data;
  status: Status;
  error: string | null;
  saving: boolean;
  /** Sends a change to the Sheet; `optimistic` updates the screen right away. */
  act: (a: Action, optimistic?: (d: Data) => Data) => Promise<boolean>;
  setConfig: (c: Config) => void;
  reload: () => void;
  config: Config | null;
};

const Ctx = createContext<Store | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY_DATA);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [cfg, setCfg] = useState<Config | null>(null);
  const [tick, setTick] = useState(0);

  const store = useCallback((d: Data) => {
    setData(d);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(d));
    } catch {}
  }, []);

  // Show the cached copy instantly, then refresh from the Sheet.
  useEffect(() => {
    const c = readConfig();
    const cached = localStorage.getItem(CACHE_KEY);
    let hasCache = false;
    if (cached && c) {
      try {
        // Restoring from localStorage (an external store) after hydration is intended here.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData({ ...EMPTY_DATA, ...(JSON.parse(cached) as Data) });
        setStatus("ready");
        hasCache = true;
      } catch {}
    }
    setCfg(c);
    if (!c) {
      setStatus("need-setup");
      return;
    }
    let alive = true;
    call(c)
      .then((json) => {
        if (!alive) return;
        if (json?.ok && json.data) {
          store(json.data);
          setStatus("ready");
          setError(null);
        } else if (json?.error === DENIED) {
          setError(null);
          setStatus("need-setup");
        } else {
          setError(json?.error ?? "Impossible de joindre le Sheet");
          if (!hasCache) setStatus("error");
        }
      })
      .catch(() => {
        if (!alive) return;
        setError("Impossible de joindre le Sheet");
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
        if (!cfg) {
          setStatus("need-setup");
          setData(before);
          return false;
        }
        const json = await call(cfg, a);
        if (!json?.ok || !json.data) {
          if (json?.error === DENIED) setStatus("need-setup");
          else setError(json?.error ?? "Enregistrement impossible");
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
    [data, cfg, store],
  );

  const setConfig = useCallback((c: Config) => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
    setStatus("loading");
    setTick((t) => t + 1);
  }, []);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  const value = useMemo(
    () => ({ data, status, error, saving, act, setConfig, reload, config: cfg }),
    [data, status, error, saving, act, setConfig, reload, cfg],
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
