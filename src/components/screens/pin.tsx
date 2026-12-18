"use client";

import { useState } from "react";
import { useData } from "@/lib/store";
import { PrimaryButton, Screen, TextInput } from "@/components/ui/base";

export function PinScreen() {
  const { setPin } = useData();
  const [v, setV] = useState("");
  return (
    <Screen gap={16}>
      <h1 className="m-0 pt-10 text-[28px] font-bold">Code d&apos;accès</h1>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (v) setPin(v);
        }}
      >
        <TextInput type="password" inputMode="numeric" autoComplete="current-password" autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder="Code" aria-label="Code d'accès" />
        <PrimaryButton type="submit">OK</PrimaryButton>
      </form>
    </Screen>
  );
}
