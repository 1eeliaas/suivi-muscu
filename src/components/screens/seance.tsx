"use client";

import { useState } from "react";
import { useData, TEMP_ROW } from "@/lib/store";
import { exercisesOf, groups, lastTime, todaysGroups } from "@/lib/calc";
import { shortDay, today } from "@/lib/date";
import { fUpTo1, parseNum } from "@/lib/format";
import { Back, Card, PrimaryButton, Screen, TextInput, Title } from "@/components/ui/base";

const selectCls =
  "min-h-12 w-full truncate rounded-xl border border-[#333333] bg-[#141414] pl-2.5 pr-8 text-[15px] font-semibold text-[#EDEDED] outline-none";
const NEW = "__new__";

export function Seance() {
  const { data, act, saving } = useData();
  const d = today();
  const todays = data.series.filter((s) => s.date === d);
  const allGroups = groups(data);

  const lastToday = todays.at(-1);
  const [group, setGroup] = useState(lastToday?.groupe || allGroups[0] || "Pecs");
  const exos = exercisesOf(data, group);
  const [exoPick, setExoPick] = useState<string>(lastToday?.exercice || "");
  const exo = exos.includes(exoPick) ? exoPick : exos[0] ?? "";

  const sets = todays.filter((s) => s.exercice === exo).sort((a, b) => a.serie - b.serie);
  const before = exo ? lastTime(data, exo, d) : null;
  const ref = sets.at(-1) ?? (before ? { charge: before.charge, reps: before.reps } : null);
  const [kg, setKg] = useState("");
  const [reps, setReps] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const others = [...new Set(todays.map((s) => s.exercice))].filter((x) => x && x !== exo);

  const chooseExo = async (v: string) => {
    if (v !== NEW) {
      setExoPick(v);
      setKg("");
      setReps("");
      return;
    }
    const name = window.prompt(`Nouvel exercice (${group})`)?.trim();
    if (!name) return;
    setExoPick(name);
    await act({ action: "addExercise", groupe: group, exercice: name }, (prev) => ({
      ...prev,
      exercices: [...prev.exercices, { groupe: group, exercice: name }],
    }));
  };

  const add = async () => {
    const charge = parseNum(kg) ?? ref?.charge ?? null;
    const r = parseNum(reps) ?? ref?.reps ?? null;
    if (!exo || charge == null || r == null || r <= 0) return;
    const serie = (sets.at(-1)?.serie ?? 0) + 1;
    const seance = [...new Set([...todaysGroups(data, d), group])].join(" / ");
    setKg("");
    setReps("");
    await act(
      { action: "addSet", date: d, seance, groupe: group, exercice: exo, serie, charge, reps: Math.round(r) },
      (prev) => ({
        ...prev,
        series: [...prev.series, { row: TEMP_ROW, date: d, seance, groupe: group, exercice: exo, serie, charge, reps: Math.round(r) }],
      }),
    );
  };

  const remove = (row: number) => {
    setOpen(null);
    act({ action: "deleteRow", sheet: "Séances", row, date: d }, (prev) => ({
      ...prev,
      series: prev.series.filter((s) => s.row !== row),
    }));
  };

  return (
    <Screen gap={14}>
      <Back />
      <Title>Séance</Title>

      <div className="grid grid-cols-[2fr_3fr] gap-2.5">
        <select
          aria-label="Groupe musculaire"
          value={group}
          onChange={(e) => {
            setGroup(e.target.value);
            setExoPick("");
          }}
          className={selectCls}
        >
          {allGroups.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <select aria-label="Exercice" value={exo} onChange={(e) => chooseExo(e.target.value)} className={selectCls}>
          {exos.map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
          {!exos.length && <option value="">Aucun exercice</option>}
          <option value={NEW}>+ Nouvel exercice</option>
        </select>
      </div>

      {before && (
        <p className="m-0 rounded-[10px] border border-[#232323] bg-[#141414] px-3 py-2.5 text-[13px] text-[#B3B3B3]">
          Dernière fois ({shortDay(before.date)}) : {before.count} × {before.reps} à {fUpTo1(before.charge)} kg
        </p>
      )}

      <Card className="p-[18px] pb-2">
        <div className="grid grid-cols-[40px_1fr_1fr] gap-2 pb-2 text-xs text-[#8F8F8F]">
          <span>Série</span>
          <span className="text-center">kg</span>
          <span className="text-center">Reps</span>
        </div>
        {sets.length === 0 && <p className="m-0 border-t border-[#232323] py-4 text-sm text-[#8F8F8F]">Aucune série pour l&apos;instant</p>}
        {sets.map((s, i) => (
          <div key={`${s.row}-${i}`} className="border-t border-[#232323]">
            <button
              type="button"
              onClick={() => setOpen(open === s.row ? null : s.row)}
              className="grid min-h-12 w-full grid-cols-[40px_1fr_1fr] items-center gap-2 text-left"
            >
              <span className="font-semibold text-[#8F8F8F]">{s.serie}</span>
              <span className="rounded-[10px] bg-[#1C1C1C] p-2.5 text-center font-semibold">{fUpTo1(s.charge)}</span>
              <span className="rounded-[10px] bg-[#1C1C1C] p-2.5 text-center font-semibold">{s.reps}</span>
            </button>
            {open === s.row && s.row !== TEMP_ROW && (
              <div className="flex justify-end pb-2">
                <button type="button" onClick={() => remove(s.row)} className="min-h-9 rounded-lg bg-[rgba(239,68,68,.14)] px-3 text-[13px] font-semibold text-[#F87171]">
                  Supprimer
                </button>
              </div>
            )}
          </div>
        ))}
        <form
          className="grid grid-cols-[40px_1fr_1fr] items-center gap-2 border-t border-[#232323] py-2"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <span className="font-semibold text-[#8F8F8F]">{(sets.at(-1)?.serie ?? 0) + 1}</span>
          <TextInput aria-label="Charge en kg" inputMode="decimal" placeholder={ref ? fUpTo1(ref.charge) : "kg"} value={kg} onChange={(e) => setKg(e.target.value)} inputClassName="text-center font-semibold" />
          <TextInput aria-label="Répétitions" inputMode="numeric" enterKeyHint="done" placeholder={ref ? String(ref.reps) : "reps"} value={reps} onChange={(e) => setReps(e.target.value)} inputClassName="text-center font-semibold" />
        </form>
      </Card>

      <PrimaryButton onClick={add} disabled={saving || !exo || (!ref && (parseNum(kg) == null || parseNum(reps) == null))} className="rounded-[14px]">
        + Ajouter la série
      </PrimaryButton>

      {others.length > 0 && (
        <section className="flex flex-col gap-2">
          {others.map((x) => {
            const g = todays.find((s) => s.exercice === x)?.groupe ?? group;
            const n = todays.filter((s) => s.exercice === x).length;
            return (
              <Card
                key={x}
                as="button"
                onClick={() => {
                  setGroup(g);
                  setExoPick(x);
                }}
                className="flex-row justify-between px-4 py-3.5"
              >
                <span className="font-semibold">{x}</span>
                <span className="text-[13px] text-[#8F8F8F]">
                  {n} série{n > 1 ? "s" : ""}
                </span>
              </Card>
            );
          })}
        </section>
      )}
    </Screen>
  );
}
