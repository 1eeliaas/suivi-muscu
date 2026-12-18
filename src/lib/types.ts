export type Profil = {
  sexe: "H" | "F" | "";
  age: number | null;
  taille: number | null;
  bf: number | null;
  poids: number | null;
  bmr: number | null;
  objKcal: number | null;
  objSteps: number | null;
  kcalParPas: number | null;
  digestion: number | null;
  kcalSeance: number | null;
};

export type Repas = { row: number; date: string; heure: string; nom: string; desc: string; kcal: number };
export type StepsRow = { row: number; date: string; steps: number; source: string };
export type PoidsRow = { row: number; date: string; kg: number };
export type Serie = {
  row: number;
  date: string;
  seance: string;
  groupe: string;
  exercice: string;
  serie: number;
  charge: number;
  reps: number;
};
export type Exercice = { groupe: string; exercice: string };

export type Data = {
  profil: Profil;
  repas: Repas[];
  steps: StepsRow[];
  poids: PoidsRow[];
  series: Serie[];
  exercices: Exercice[];
};

export type Action =
  | { action: "addMeal"; date: string; heure: string; nom: string; desc?: string; kcal: number }
  | { action: "setSteps"; date: string; steps: number; source: "Santé" | "Manuel" }
  | { action: "setWeight"; date: string; kg: number }
  | {
      action: "addSet";
      date: string;
      seance: string;
      groupe: string;
      exercice: string;
      serie: number;
      charge: number;
      reps: number;
    }
  | { action: "deleteRow"; sheet: "Repas" | "Steps" | "Poids" | "Séances"; row: number; date: string }
  | {
      action: "setProfil";
      sexe: "H" | "F";
      age: number | null;
      taille: number | null;
      bf: number | null;
      objKcal?: number | null;
      objSteps?: number | null;
    }
  | { action: "addExercise"; groupe: string; exercice: string };

export const EMPTY_DATA: Data = {
  profil: {
    sexe: "",
    age: null,
    taille: null,
    bf: null,
    poids: null,
    bmr: null,
    objKcal: 2800,
    objSteps: 10000,
    kcalParPas: 0.0005,
    digestion: 0.1,
    kcalSeance: 350,
  },
  repas: [],
  steps: [],
  poids: [],
  series: [],
  exercices: [],
};
