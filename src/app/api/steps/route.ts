import { checkPin, writeSheet } from "@/lib/sheet";

/**
 * Called by the iPhone Shortcut: POST { "steps": 7420, "date": "2026-12-18" } with header x-pin.
 * "date" is optional (defaults to today in Paris time).
 */
export async function POST(req: Request) {
  if (!checkPin(req)) return Response.json({ ok: false, error: "Code incorrect" }, { status: 401 });
  let body: { steps?: unknown; date?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "JSON invalide" }, { status: 400 });
  }
  const steps = Math.round(Number(String(body.steps ?? "").replace(/\s/g, "").replace(",", ".")));
  if (!Number.isFinite(steps) || steps < 0) {
    return Response.json({ ok: false, error: "Nombre de pas invalide" }, { status: 400 });
  }
  const date =
    typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
      ? body.date
      : new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
  try {
    const reply = await writeSheet({ action: "setSteps", date, steps, source: "Santé" });
    if (!reply.ok) return Response.json(reply, { status: 502 });
    return Response.json({ ok: true, date, steps });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
