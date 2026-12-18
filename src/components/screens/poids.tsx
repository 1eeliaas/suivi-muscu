"use client";

import { useMemo, useState } from "react";
import { useData, TEMP_ROW } from "@/lib/store";
import { AVG_WINDOWS, PERIODS, dailyMap, periodSeries, windowAverage, type Period } from "@/lib/calc";
import { today } from "@/lib/date";
import { fOne, fSigned, fUpTo1, parseNum } from "@/lib/format";
import { Averages, Back, Card, Pill, PrimaryButton, Screen, TextInput, Title } from "@/components/ui/base";
import { Flow } from "@/components/ui/flow";
import { LineChart } from "@/components/ui/line-chart";
import { PeriodTabs } from "@/components/ui/period-tabs";

export function Poids() {
  const { data, act, saving } = useData();
  const [period, setPeriod] = useState<Period>("1M");
  const [draft, setDraft] = useState("");
  const d = today();

  const m = useMemo(() => dailyMap(data.poids.map((w) => ({ date: w.date, v: w.kg })), "last"), [data.poids]);
  const chart = useMemo(() => periodSeries(m, period), [m, period]);
  const sorted = [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const last = sorted.at(-1)?.[1] ?? null;
  const pts = chart.points;
  const diff = pts.length > 1 ? pts[pts.length - 1].value - pts[0].value : null;

  const add = async () => {
    const kg = parseNum(draft);
    if (kg == null || kg <= 0) return;
    setDraft("");
    await act({ action: "setWeight", date: d, kg }, (prev) => ({
      ...prev,
      poids: [...prev.poids.filter((w) => w.date !== d), { row: TEMP_ROW, date: d, kg }],
    }));
  };

  return (
    <Screen gap={14}>
      <Back />
      <Title>Poids</Title>

      <Card className="gap-3.5 p-[18px]">
        <div className="flex items-center gap-2.5">
          <span className="whitespace-nowrap text-[32px] font-bold">
            {last != null ? <Flow value={last} decimals={1} /> : "—"} kg
          </span>
          {diff != null && Math.abs(diff) >= 0.05 && <Pill tone="good">{fSigned(diff, fOne)} kg</Pill>}
        </div>
        <PeriodTabs value={period} onChange={setPeriod} options={PERIODS.map((p) => ({ value: p, label: p }))} />
        <LineChart
          points={pts}
          axis={chart.axis}
          curve={chart.curve}
          tick={(v) => fUpTo1(v)}
          format={(v) => `${fOne(v)} kg`}
          label="Poids"
        />
      </Card>

      <Card className="gap-2.5 p-[18px]">
        <label htmlFor="pw" className="text-[15px] font-semibold">Pesée du jour</label>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <TextInput id="pw" placeholder="kg" inputMode="decimal" enterKeyHint="done" value={draft} onChange={(e) => setDraft(e.target.value)} suffix="kg" />
          <PrimaryButton type="submit" disabled={saving || parseNum(draft) == null}>Ajouter</PrimaryButton>
        </form>
      </Card>

      <Averages
        title="Moyennes"
        unit="en kg"
        items={AVG_WINDOWS.map((w) => {
          const v = windowAverage(m, w.days);
          return { label: w.label, value: v == null ? "—" : fOne(v) };
        })}
      />
    </Screen>
  );
}
