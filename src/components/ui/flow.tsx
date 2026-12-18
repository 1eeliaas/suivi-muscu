"use client";

import NumberFlow from "@number-flow/react";

/** Rolling digits (NumberFlow) with French formatting. */
export function Flow({ value, decimals = 0, signed = false, className = "" }: {
  value: number;
  decimals?: number;
  signed?: boolean;
  className?: string;
}) {
  return (
    <NumberFlow
      value={value}
      locales="fr-FR"
      format={{
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        signDisplay: signed ? "exceptZero" : "auto",
      }}
      className={`tabular-nums ${className}`}
      willChange
    />
  );
}
