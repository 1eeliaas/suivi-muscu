"use client";

import { useState } from "react";
import { useData } from "@/lib/store";
import { Card, PrimaryButton, Screen, TextInput } from "@/components/ui/base";

/** First launch: link to the Google script + secret key. Stored on this phone only. */
export function SetupScreen() {
  const { setConfig, config } = useData();
  const [url, setUrl] = useState(config?.url ?? "");
  const [key, setKey] = useState("");
  const valid = /^https:\/\/script\.google(usercontent)?\.com\//.test(url.trim()) && key.trim().length > 0;

  return (
    <Screen gap={16}>
      <h1 className="m-0 pt-10 text-[28px] font-bold">Connexion</h1>
      {config && <p className="m-0 text-sm text-[#F87171]">Lien ou clé incorrect, vérifie-les.</p>}
      <Card className="gap-3.5 px-[18px] py-4">
        <form
          className="flex flex-col gap-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) setConfig({ url: url.trim(), key: key.trim() });
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#8F8F8F]">Lien du script Google</span>
            <TextInput inputMode="url" autoCapitalize="off" autoCorrect="off" placeholder="https://script.google.com/…/exec" value={url} onChange={(e) => setUrl(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#8F8F8F]">Clé</span>
            <TextInput type="password" autoCapitalize="off" autoCorrect="off" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} />
          </label>
          <PrimaryButton type="submit" disabled={!valid}>Se connecter</PrimaryButton>
        </form>
      </Card>
    </Screen>
  );
}
