"use client";

import { useData } from "@/lib/store";
import { go } from "@/lib/nav";
import { latestWeight, sessionsThisWeek, stepsOn, eatenOn, todaysGroups } from "@/lib/calc";
import { today } from "@/lib/date";
import { fInt, fOne } from "@/lib/format";
import { Bar, Card, Chevron, PrimaryButton, Screen } from "@/components/ui/base";
import { Flow } from "@/components/ui/flow";

export function Accueil() {
  const { data } = useData();
  const d = today();
  const eaten = eatenOn(data, d);
  const steps = stepsOn(data, d) ?? 0;
  const objKcal = data.profil.objKcal ?? 2800;
  const objSteps = data.profil.objSteps ?? 10000;
  const poids = latestWeight(data);
  const seances = sessionsThisWeek(data);
  const groupes = todaysGroups(data, d);

  return (
    <Screen gap={16}>
      <header className="pt-2">
        <h1 className="m-0 text-[30px] font-bold">Salut Elias</h1>
      </header>

      <Card as="button" onClick={() => go("kcal")} className="gap-2.5 px-[18px] py-4">
        <div className="flex w-full items-center justify-between">
          <h2 className="m-0 text-[15px] font-semibold">Calories</h2>
          <span className="flex items-center gap-1 text-[13px] text-[#8F8F8F]">
            Objectif {fInt(objKcal)} <Chevron />
          </span>
        </div>
        <p className="m-0 text-[34px] font-bold">
          <Flow value={eaten} /> <span className="text-[15px] font-medium text-[#8F8F8F]">kcal</span>
        </p>
        <div className="w-full">
          <Bar ratio={eaten / objKcal} />
        </div>
      </Card>

      <Card as="button" onClick={() => go("steps")} className="gap-2.5 px-[18px] py-4">
        <h2 className="m-0 text-[15px] font-semibold">Steps</h2>
        <p className="m-0 text-[34px] font-bold">
          <Flow value={steps} /> <span className="text-[15px] font-medium text-[#8F8F8F]">/ {fInt(objSteps)}</span>
        </p>
        <div className="w-full">
          <Bar ratio={steps / objSteps} color="#8F8F8F" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card as="button" onClick={() => go("poids")} className="gap-1 px-[18px] py-4">
          <span className="flex w-full items-center justify-between text-[15px] font-semibold">
            Poids <Chevron />
          </span>
          <span className="text-2xl font-bold">{poids != null ? `${fOne(poids)} kg` : "—"}</span>
        </Card>
        <Card as="button" onClick={() => go("progres")} className="gap-1 px-[18px] py-4">
          <span className="flex w-full items-center justify-between text-[15px] font-semibold">
            Progression <Chevron />
          </span>
          <span className="text-2xl font-bold">
            {seances} séance{seances > 1 ? "s" : ""}
          </span>
        </Card>
      </div>

      <Card className="gap-2.5 px-[18px] py-4">
        <h2 className="m-0 text-[15px] font-semibold">Séance du jour</h2>
        <p className="m-0 text-[22px] font-bold">{groupes.length ? groupes.join(" / ") : "Pas encore commencée"}</p>
        <PrimaryButton onClick={() => go("seance")} className="mt-1 min-h-[50px] rounded-[14px] text-base">
          {groupes.length ? "Continuer la séance" : "Démarrer la séance"}
        </PrimaryButton>
      </Card>
    </Screen>
  );
}
