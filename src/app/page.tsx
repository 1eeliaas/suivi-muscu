"use client";

import { DataProvider, useData } from "@/lib/store";
import { useRoute } from "@/lib/nav";
import { Accueil } from "@/components/screens/accueil";
import { Calories } from "@/components/screens/calories";
import { Profil } from "@/components/screens/profil";
import { Steps } from "@/components/screens/steps";
import { Poids } from "@/components/screens/poids";
import { Progression } from "@/components/screens/progression";
import { Seance } from "@/components/screens/seance";
import { SetupScreen } from "@/components/screens/setup";
import { Toast } from "@/components/ui/toast";

function App() {
  const route = useRoute();
  const { status } = useData();
  if (route === null || status === "loading") return <div className="min-h-dvh" />;
  if (status === "need-setup") return <SetupScreen />;
  return (
    <>
      {route === "" && <Accueil />}
      {route === "kcal" && <Calories />}
      {route === "profil" && <Profil />}
      {route === "steps" && <Steps />}
      {route === "poids" && <Poids />}
      {route === "progres" && <Progression />}
      {route === "seance" && <Seance />}
      <Toast />
    </>
  );
}

export default function Page() {
  return (
    <DataProvider>
      <App />
    </DataProvider>
  );
}
