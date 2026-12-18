import "server-only";
import type { Action, Data } from "./types";

type SheetReply = { ok: true; data: Data } | { ok: false; error: string };

function config() {
  const url = process.env.SHEET_API_URL;
  const token = process.env.SHEET_TOKEN;
  if (!url || !token) throw new Error("SHEET_API_URL et SHEET_TOKEN doivent être définis");
  return { url, token };
}

/** The app's PIN. Every API call must send it in the x-pin header. */
export function checkPin(req: Request): boolean {
  const pin = process.env.APP_PIN;
  if (!pin) return true;
  const sent = req.headers.get("x-pin") ?? new URL(req.url).searchParams.get("pin");
  return sent === pin;
}

async function parse(res: Response): Promise<SheetReply> {
  const text = await res.text();
  try {
    return JSON.parse(text) as SheetReply;
  } catch {
    return { ok: false, error: `Réponse inattendue du Sheet (${res.status})` };
  }
}

export async function readSheet(): Promise<SheetReply> {
  const { url, token } = config();
  const res = await fetch(`${url}?token=${encodeURIComponent(token)}`, { cache: "no-store", redirect: "follow" });
  return parse(res);
}

export async function writeSheet(action: Action): Promise<SheetReply> {
  const { url, token } = config();
  const res = await fetch(url, {
    method: "POST",
    // text/plain avoids a CORS preflight on Apps Script and is what it expects.
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...action, token }),
    cache: "no-store",
    redirect: "follow",
  });
  return parse(res);
}
