"use client";

import { useEffect, useState } from "react";

export type Route = "" | "kcal" | "profil" | "steps" | "poids" | "progres" | "seance";
const ROUTES: Route[] = ["", "kcal", "profil", "steps", "poids", "progres", "seance"];

function read(): Route {
  const h = window.location.hash.replace(/^#\/?/, "") as Route;
  return ROUTES.includes(h) ? h : "";
}

/** Hash navigation, so the iPhone back swipe and the browser back button work. */
export function go(r: Route) {
  window.location.hash = r ? `/${r}` : "";
}

export function useRoute(): Route | null {
  const [r, setR] = useState<Route | null>(null);
  useEffect(() => {
    const on = () => {
      setR(read());
      window.scrollTo(0, 0);
    };
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return r;
}
