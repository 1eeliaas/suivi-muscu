"use client";

import { useMemo, useState } from "react";
import { useData, TEMP_ROW } from "@/lib/store";
import { AVG_WINDOWS, PERIODS, dailyMap, periodSeries, stepsOn, windowAverage, type Period } from "@/lib/calc";
import { today } from "@/lib/date";
import { fInt, fK, parseNum } from "@/lib/format";
import { Averages, Back, Card, PrimaryButton, Screen, TextInput, Title } from "@/components/ui/base";
import { Flow } from "@/components/ui/flow";
import { LineChart } from "@/components/ui/line-chart";
import { PeriodTabs } from "@/components/ui/period-tabs";

export function Steps() {
  const { data, act, saving } = useData();
  const [period, setPeriod] = useState<Period>("1M");
  const [draft, setDraft] = useState("");
  const d = today();

  const m = useMemo(() => dailyMap(data.steps.map((s) => ({ date: s.date, v: s.steps })), "sum"), [data.steps]);
  const chart = useMemo(() => periodSeries(m, period), [m, period]);
  const todaySteps = stepsOn(data, d) ?? 0;

  const add = async () => {
    const steps = parseNum(draft);
    if (steps == null || steps < 0) return;
    setDraft("");
    await act({ action: "setSteps", date: d, steps: Math.round(steps), source: "Manuel" }, (prev) => ({
      ...prev,
      steps: [...prev.steps.filter((s) => s.date !== d), { row: TEMP_ROW, date: d, steps: Math.round(steps), source: "Manuel" }],
    }));
  };

  return (
    <Screen gap={14}>
      <Back />
      <Title>Steps</Title>

      <Card className="gap-3.5 p-[18px]">
        <span className="whitespace-nowrap text-[32px] font-bold">
          <Flow value={todaySteps} />
        </span>
        <PeriodTabs value={period} onChange={setPeriod} options={PERIODS.map((p) => ({ value: p, label: p }))} />
        <LineChart
          points={chart.points}
          axis={chart.axis}
          curve={chart.curve}
          tick={fK}
          format={(v) => fInt(v) + (period === "1M" ? " steps" : " / jour")}
          label="Steps par jour"
        />
      </Card>

      <Card className="gap-2.5 px-[18px] py-4">
        <label htmlFor="st" className="text-[13px] text-[#B3B3B3]">Ajoute tes steps à la main</label>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <TextInput id="st" placeholder="steps" inputMode="numeric" enterKeyHint="done" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <PrimaryButton type="submit" disabled={saving || parseNum(draft) == null}>Ajouter</PrimaryButton>
        </form>
      </Card>

      <Averages
        title="Moyennes"
        unit="steps / jour"
        items={AVG_WINDOWS.map((w) => {
          const v = windowAverage(m, w.days);
          return { label: w.label, value: v == null ? "—" : fInt(v) };
        })}
      />
    </Screen>
  );
}
