import { connection } from "next/server";
import { checkPin, readSheet, writeSheet } from "@/lib/sheet";
import type { Action } from "@/lib/types";

const ACTIONS = new Set(["addMeal", "setSteps", "setWeight", "addSet", "deleteRow", "setProfil", "addExercise"]);

export async function GET(req: Request) {
  await connection();
  if (!checkPin(req)) return Response.json({ ok: false, error: "Code incorrect" }, { status: 401 });
  try {
    const reply = await readSheet();
    return Response.json(reply, { status: reply.ok ? 200 : 502 });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!checkPin(req)) return Response.json({ ok: false, error: "Code incorrect" }, { status: 401 });
  let body: Action;
  try {
    body = (await req.json()) as Action;
  } catch {
    return Response.json({ ok: false, error: "JSON invalide" }, { status: 400 });
  }
  if (!body || !ACTIONS.has(body.action)) {
    return Response.json({ ok: false, error: "Action inconnue" }, { status: 400 });
  }
  try {
    const reply = await writeSheet(body);
    return Response.json(reply, { status: reply.ok ? 200 : 502 });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
