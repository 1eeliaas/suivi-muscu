"use client";

/** Settings button: only the gear shows; it expands to reveal "Réglages" (ExpandableTabs behaviour). */
export function GearButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Réglages" className="xt flex h-11 items-center rounded-[14px] border border-[#232323] bg-[#141414] px-[11px] text-[#EDEDED]">
      <span className="gear" aria-hidden="true" />
      <span className="xt-l" aria-hidden="true">Réglages</span>
    </button>
  );
}
