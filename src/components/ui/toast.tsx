"use client";

import { useData } from "@/lib/store";

/** Small bar at the bottom for sync errors. */
export function Toast() {
  const { error, status, reload } = useData();
  if (!error && status !== "error") return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
      <button
        type="button"
        onClick={reload}
        className="flex max-w-[400px] items-center gap-3 rounded-2xl border border-[#333333] bg-[#1C1C1C] px-4 py-3 text-left text-sm shadow-[0_8px_30px_rgba(0,0,0,.6)]"
      >
        <span className="text-[#F87171]">●</span>
        <span className="flex-1">{error ?? "Impossible de charger tes données"}</span>
        <span className="font-semibold text-[#B3B3B3]">Réessayer</span>
      </button>
    </div>
  );
}
