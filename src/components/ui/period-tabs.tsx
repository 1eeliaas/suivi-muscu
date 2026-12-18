"use client";

import { motion } from "motion/react";
import { useId } from "react";

/** Pill tabs with a gliding white indicator (GlidePillTabs style). */
export function PeriodTabs<T extends string>({ value, options, onChange, label = "Période" }: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label?: string;
}) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className="flex gap-0.5 rounded-full border border-[rgba(237,237,237,.06)] bg-[rgba(237,237,237,.035)] p-1">
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={sel}
            onClick={() => onChange(o.value)}
            className={`relative min-h-9 flex-1 rounded-full text-[13px] font-semibold transition-colors ${sel ? "text-[#0A0A0A]" : "text-[rgba(237,237,237,.6)]"}`}
          >
            {sel && (
              <motion.span
                layoutId={`pill-${id}`}
                className="absolute inset-0 rounded-full bg-[#EDEDED]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
