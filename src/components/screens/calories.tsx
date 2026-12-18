"use client";

import { useState } from "react";
import { useData, TEMP_ROW } from "@/lib/store";
import { go } from "@/lib/nav";
import { dayBalance, latestWeight } from "@/lib/calc";
import { mealName, nowTime, today } from "@/lib/date";
import { fInt, fOne, parseNum } from "@/lib/format";
import { Back, Card, Chevron, Pill, PrimaryButton, Screen, TextInput, Title } from "@/components/ui/base";
import { Flow } from "@/components/ui/flow";
import { GearButton } from "@/components/ui/gear-button";

export function Calories() {
  const { data, act, saving } = useData();
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const d = today();
  const b = dayBalance(data, d);
  const meals = data.repas.filter((r) => r.date === d).sort((x, y) => x.heure.localeCompare(y.heure));
  const poids = latestWeight(data);
  const deficit = b.bilan <= 0;

  const add = async () => {
    const kcal = parseNum(draft);
    if (kcal == null || kcal <= 0) return;
    const heure = nowTime();
    const nom = mealName(heure);
    setDraft("");
    await act({ action: "addMeal", date: d, heure, nom, kcal }, (prev) => ({
      ...prev,
      repas: [...prev.repas, { row: TEMP_ROW, date: d, heure, nom, desc: "", kcal }],
    }));
  };

  const remove = (row: number) => {
    setOpen(null);
    act({ action: "deleteRow", sheet: "Repas", row, date: d }, (prev) => ({
      ...prev,
      repas: prev.repas.filter((r) => r.row !== row),
    }));
  };

  return (
    <Screen>
      <Back />
      <Title right={<GearButton onClick={() => go("profil")} />}>Calories</Title>

      <Card className="gap-3 px-[18px] py-4">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-[15px] font-semibold">Bilan du jour</h2>
          {b.hasBmr && <Pill tone={deficit ? "good" : "bad"}>{deficit ? "Déficit" : "Surplus"}</Pill>}
        </div>
        {b.hasBmr ? (
          <p className="m-0 text-4xl font-bold">
            <Flow value={b.bilan} signed /> <span className="text-[15px] font-medium text-[#8F8F8F]">kcal</span>
          </p>
        ) : (
          <button type="button" onClick={() => go("profil")} className="self-start text-left text-sm text-[#B3B3B3] underline underline-offset-4">
            Remplis ton profil pour calculer ton bilan
          </button>
        )}
      </Card>

      <Card className="gap-2.5 p-[18px]">
        <label htmlFor="kc" className="text-[15px] font-semibold">Ajouter un repas</label>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <TextInput id="kc" placeholder="kcal" inputMode="numeric" enterKeyHint="done" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <PrimaryButton type="submit" disabled={saving || !parseNum(draft)}>Ajouter</PrimaryButton>
        </form>
      </Card>

      <Card className="p-[18px] pb-1.5">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="m-0 text-[15px] font-semibold">Repas du jour</h2>
          <span className="text-[13px] text-[#8F8F8F]">{fInt(b.eaten)} kcal</span>
        </div>
        {meals.length === 0 && <p className="m-0 border-t border-[#232323] py-4 text-sm text-[#8F8F8F]">Aucun repas noté aujourd&apos;hui</p>}
        {meals.map((m, i) => (
          <div key={`${m.row}-${i}`} className="border-t border-[#232323]">
            <button
              type="button"
              onClick={() => setOpen(open === m.row ? null : m.row)}
              className="flex min-h-[52px] w-full items-center justify-between gap-3 text-left"
            >
              <span className="flex flex-col gap-0.5">
                <span className="font-semibold">{m.nom}</span>
                {m.desc && <span className="text-[13px] text-[#8F8F8F]">{m.desc}</span>}
              </span>
              <span className="text-[17px] font-bold">{fInt(m.kcal)}</span>
            </button>
            {open === m.row && m.row !== TEMP_ROW && (
              <div className="flex justify-end pb-3">
                <button type="button" onClick={() => remove(m.row)} className="min-h-9 rounded-lg bg-[rgba(239,68,68,.14)] px-3 text-[13px] font-semibold text-[#F87171]">
                  Supprimer
                </button>
              </div>
            )}
          </div>
        ))}
      </Card>

      <Card as="button" onClick={() => go("poids")} className="min-h-11 flex-row items-center justify-between gap-3 px-[18px] py-3.5">
        <span className="text-[15px] font-semibold">Voir mon poids</span>
        <span className="flex items-center gap-1.5">
          <span className="text-lg font-bold">{poids != null ? `${fOne(poids)} kg` : "—"}</span>
          <Chevron />
        </span>
      </Card>
    </Screen>
  );
}
