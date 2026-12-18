"use client";

import { useState } from "react";
import { useData, TEMP_ROW } from "@/lib/store";
import { go } from "@/lib/nav";
import { computeBmr, latestWeight } from "@/lib/calc";
import { today } from "@/lib/date";
import { fUpTo1, parseNum } from "@/lib/format";
import { Back, Card, PrimaryButton, Screen, TextInput, Title } from "@/components/ui/base";
import { Flow } from "@/components/ui/flow";
import { PeriodTabs } from "@/components/ui/period-tabs";

const str = (v: number | null) => (v == null ? "" : fUpTo1(v).replace(/\s/g, ""));

export function Profil() {
  const { data, act, saving } = useData();
  const p = data.profil;
  const poids0 = latestWeight(data);
  const [sexe, setSexe] = useState<"H" | "F">(p.sexe === "F" ? "F" : "H");
  const [age, setAge] = useState(str(p.age));
  const [taille, setTaille] = useState(str(p.taille));
  const [poids, setPoids] = useState(str(poids0));
  const [bf, setBf] = useState(str(p.bf));
  const [objKcal, setObjKcal] = useState(str(p.objKcal));
  const [objSteps, setObjSteps] = useState(str(p.objSteps));
  const [done, setDone] = useState(false);

  const bmr = computeBmr({ sexe, age: parseNum(age), taille: parseNum(taille), poids: parseNum(poids), bf: parseNum(bf) });

  const save = async () => {
    const kg = parseNum(poids);
    const d = today();
    let ok = await act(
      { action: "setProfil", sexe, age: parseNum(age), taille: parseNum(taille), bf: parseNum(bf), objKcal: parseNum(objKcal), objSteps: parseNum(objSteps) },
      (prev) => ({
        ...prev,
        profil: { ...prev.profil, sexe, age: parseNum(age), taille: parseNum(taille), bf: parseNum(bf), objKcal: parseNum(objKcal) ?? prev.profil.objKcal, objSteps: parseNum(objSteps) ?? prev.profil.objSteps },
      }),
    );
    if (ok && kg != null && kg !== poids0) {
      ok = await act({ action: "setWeight", date: d, kg }, (prev) => ({
        ...prev,
        poids: [...prev.poids.filter((w) => w.date !== d), { row: TEMP_ROW, date: d, kg }],
      }));
    }
    if (ok) {
      setDone(true);
      setTimeout(() => go("kcal"), 500);
    }
  };

  return (
    <Screen>
      <Back to="kcal" label="Calories" />
      <Title>Mon profil</Title>

      <Card className="gap-3.5 px-[18px] py-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#8F8F8F]">Sexe</span>
          <PeriodTabs
            label="Sexe"
            value={sexe}
            onChange={setSexe}
            options={[
              { value: "H", label: "Homme" },
              { value: "F", label: "Femme" },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field id="age" label="Âge" suffix="ans" value={age} onChange={setAge} mode="numeric" />
          <Field id="taille" label="Taille" suffix="cm" value={taille} onChange={setTaille} mode="numeric" />
          <Field id="poids" label="Poids" suffix="kg" value={poids} onChange={setPoids} mode="decimal" />
          <Field id="bf" label="Masse grasse (option)" suffix="%" value={bf} onChange={setBf} mode="decimal" />
        </div>
      </Card>

      <Card className="gap-1.5 px-[18px] py-4">
        <span className="text-[13px] text-[#8F8F8F]">Métabolisme de base</span>
        <p className="m-0 text-4xl font-bold">
          {bmr != null ? <Flow value={bmr} /> : "—"} <span className="text-[15px] font-medium text-[#8F8F8F]">kcal / jour</span>
        </p>
      </Card>

      <Card className="gap-3.5 px-[18px] py-4">
        <div className="grid grid-cols-2 gap-3">
          <Field id="ok" label="Objectif kcal" suffix="kcal" value={objKcal} onChange={setObjKcal} mode="numeric" />
          <Field id="os" label="Objectif steps" value={objSteps} onChange={setObjSteps} mode="numeric" />
        </div>
      </Card>

      <PrimaryButton onClick={save} disabled={saving} className="min-h-[52px] rounded-[14px] text-base">
        {done ? "Enregistré" : saving ? "Enregistrement…" : "Enregistrer"}
      </PrimaryButton>
    </Screen>
  );
}

function Field({ id, label, suffix, value, onChange, mode }: {
  id: string;
  label: string;
  suffix?: string;
  value: string;
  onChange: (v: string) => void;
  mode: "numeric" | "decimal";
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="truncate text-xs font-medium text-[#8F8F8F]">{label}</label>
      <TextInput id={id} inputMode={mode} value={value} suffix={suffix} onChange={(e) => onChange(e.target.value)} inputClassName="font-semibold" />
    </div>
  );
}
