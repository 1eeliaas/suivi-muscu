"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { go, type Route } from "@/lib/nav";

export function Screen({ children, gap = 12 }: { children: ReactNode; gap?: number }) {
  return (
    <main
      className="mx-auto flex w-full max-w-[440px] flex-col px-5 pb-8 pt-[max(48px,calc(env(safe-area-inset-top)+16px))]"
      style={{ gap }}
    >
      {children}
    </main>
  );
}

export function Back({ to = "", label = "Accueil" }: { to?: Route; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => go(to)}
      className="-mb-2 -ml-2 -mt-3 flex min-h-11 items-center gap-0.5 self-start rounded-xl pl-1 pr-3 text-[15px] font-medium text-[#B3B3B3] active:opacity-70"
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 6l-6 6 6 6" />
      </svg>
      {label}
    </button>
  );
}

export function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <h1 className="m-0 text-[28px] font-bold">{children}</h1>
      {right}
    </header>
  );
}

export function Card({ children, className = "", as: As = "section", onClick }: {
  children: ReactNode;
  className?: string;
  as?: "section" | "button" | "div";
  onClick?: () => void;
}) {
  return (
    <As
      {...(As === "button" ? { type: "button" as const } : {})}
      onClick={onClick}
      className={`flex flex-col rounded-[18px] border border-[#232323] bg-[#141414] text-left ${As === "button" ? "w-full active:opacity-80" : ""} ${className}`}
    >
      {children}
    </As>
  );
}

export function Chevron() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8F8F8F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function PrimaryButton({ className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...p}
      className={`min-h-12 rounded-xl bg-[#EDEDED] px-5 text-[15px] font-bold text-[#0A0A0A] active:opacity-80 disabled:opacity-40 ${className}`}
    />
  );
}

export function TextInput({ suffix, className = "", inputClassName = "", ...p }: InputHTMLAttributes<HTMLInputElement> & { suffix?: string; inputClassName?: string }) {
  return (
    <div className={`relative min-w-0 flex-1 ${className}`}>
      <input
        {...p}
        className={`min-h-12 w-full rounded-xl border border-[#333333] bg-[#1C1C1C] pl-3.5 text-base font-medium text-[#EDEDED] outline-none placeholder:text-[#6B6B6B] focus:border-[#5A5A5A] ${suffix ? "pr-11" : "pr-3.5"} ${inputClassName}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-[#8F8F8F]">{suffix}</span>
      )}
    </div>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone: "good" | "bad" | "neutral" }) {
  const cls =
    tone === "good"
      ? "text-[#22C55E] bg-[rgba(34,197,94,.12)]"
      : tone === "bad"
        ? "text-[#F87171] bg-[rgba(239,68,68,.14)]"
        : "text-[#B3B3B3] bg-[#1C1C1C]";
  return <span className={`whitespace-nowrap rounded-full px-2 py-[3px] text-xs font-bold ${cls}`}>{children}</span>;
}

export function Bar({ ratio, color = "#EDEDED" }: { ratio: number; color?: string }) {
  const pct = Math.max(0, Math.min(1, ratio)) * 100;
  return (
    <div className="h-2.5 overflow-hidden rounded-[5px] bg-[#262626]">
      <div className="h-full rounded-[5px] transition-[width] duration-700 ease-out" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function Averages({ title, unit, items }: { title: string; unit: string; items: { label: string; value: string }[] }) {
  return (
    <Card className="gap-2.5 px-3.5 py-4">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="m-0 text-[15px] font-semibold">{title}</h2>
        <span className="text-xs text-[#8F8F8F]">{unit}</span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {items.map((it) => (
          <div key={it.label} className="flex flex-col items-center gap-1 rounded-xl bg-[#1C1C1C] px-0.5 py-2.5">
            <span className="whitespace-nowrap text-[11px] text-[#8F8F8F]">{it.label}</span>
            <span className="text-base font-bold">{it.value}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
