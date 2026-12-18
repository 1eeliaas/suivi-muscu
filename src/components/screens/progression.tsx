"use client";

import { useMemo, useState } from "react";
import { useData } from "@/lib/store";
import { dailyMap, exercisesOf, groups, progressSeries, sessionsThisWeek, weekAverage } from "@/lib/calc";
import { fInt, fOne, fSigned, fUpTo1 } from "@/lib/format";
import { Back, Card, Pill, Screen, Title } from "@/components/ui/base";
import { Flow } from "@/components/ui/flow";
import { LineChart } from "@/components/ui/line-chart";

const selectCls =
  "min-h-12 w-full truncate rounded-xl border border-[#333333] bg-[#141414] pl-2.5 pr-8 text-[15px] font-semibold text-[#EDEDED] outline-none";

export function Progression() {
  const { data } = useData();
  const allGroups = groups(data);
  const [group, setGroup] = useState(allGroups[0] ?? "Pecs");
  const [exo, setExo] = useState<string>("all");
  const exos = exercisesOf(data, group);
  const exercice = exo !== "all" && exos.includes(exo) ? exo : null;

  const points = useMemo(() => progressSeries(data, group, exercice), [data, group, exercice]);
  const last = points.at(-1)?.value ?? null;
  const diff = points.length > 1 ? points[points.length - 1].value - points[0].value : null;
  const fmt = (v: number) => (exercice ? `${fUpTo1(v)} kg` : `${fOne(v)} t`);

  const kcalWeek = weekAverage(dailyMap(data.repas.map((r) => ({ date: r.date, v: r.kcal })), "sum"));
  const stepsWeek = weekAverage(dailyMap(data.steps.map((s) => ({ date: s.date, v: s.steps })), "sum"));
  const seances = sessionsThisWeek(data);
  const first = points[0]?.title.replace("Sem. du ", "") ?? "";
  const mid = points[Math.floor((points.length - 1) / 2)]?.title.replace("Sem. du ", "") ?? "";
  const end = points.at(-1)?.title.replace("Sem. du ", "") ?? "";

  return (
    <Screen gap={14}>
      <Back />
      <Title>Progression</Title>

      <div className="grid grid-cols-[2fr_3fr] gap-2.5">
        <select
          aria-label="Groupe musculaire"
          value={group}
          onChange={(e) => {
            setGroup(e.target.value);
            setExo("all");
          }}
          className={selectCls}
        >
          {allGroups.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <select aria-label="Exercice" value={exercice ?? "all"} onChange={(e) => setExo(e.target.value)} className={selectCls}>
          <option value="all">Tout le groupe</option>
          {exos.map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
      </div>

      <Card className="gap-3.5 p-[18px]">
        <div className="flex items-center gap-2.5">
          <span className="whitespace-nowrap text-[32px] font-bold">
            {last != null ? <Flow value={last} decimals={exercice ? 0 : 1} /> : "—"} {exercice ? "kg" : "t"}
          </span>
          {diff != null && Math.abs(diff) > 0.001 && <Pill tone={diff > 0 ? "good" : "bad"}>{fSigned(diff, exercice ? fUpTo1 : fOne)}</Pill>}
        </div>
        <LineChart
          points={points}
          axis={[first, mid, end]}
          curve
          tick={(v) => fUpTo1(v)}
          format={fmt}
          label={exercice ? `Charge max par semaine, ${exercice}` : `Volume par semaine, ${group}`}
          empty="Aucune série sur 12 semaines"
        />
      </Card>

      <section className="grid grid-cols-2 gap-3">
        <Card className="gap-1 p-[18px]">
          <span className="text-xs text-[#8F8F8F]">Moy. kcal / jour</span>
          <span className="text-2xl font-bold">{kcalWeek != null ? fInt(kcalWeek) : "—"}</span>
        </Card>
        <Card className="gap-1 p-[18px]">
          <span className="text-xs text-[#8F8F8F]">Moy. steps / jour</span>
          <span className="text-2xl font-bold">{stepsWeek != null ? fInt(stepsWeek) : "—"}</span>
        </Card>
      </section>

      <Card className="flex-row items-center justify-between p-[18px]">
        <span className="font-semibold">Séances cette semaine</span>
        <span className="text-[22px] font-bold">{seances}</span>
      </Card>
    </Screen>
  );
}
