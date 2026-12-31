import type { ItemsType } from "@root/types/itemsType";

interface Formula extends ItemsType {
  calculate: (weight: number, reps: number) => number;
}

const brzycki: Formula = {
  name: "Brzycki's formula",
  value: "weight * (36 / (37 - reps))",
  calculate: (weight, reps) => weight * (36 / (37 - reps)),
};

// `value` is what users already have saved in localStorage, so changing it
// resets their selected formula. It is only an identifier and never evaluated.
export const formulas: Formula[] = [
  brzycki,
  {
    name: "Epley's formula",
    value: "weight * (1 + 0.0333 * reps)",
    calculate: (weight, reps) => weight * (1 + 0.0333 * reps),
  },
  {
    name: "Lander's formula",
    value: "(100 * weight) / (101.3 - 2.67123 * reps)",
    calculate: (weight, reps) => (100 * weight) / (101.3 - 2.671_23 * reps),
  },
  {
    name: "Lombardi's formula",
    value: "weight * reps ^ 0.1",
    calculate: (weight, reps) => weight * Math.pow(reps, 0.1),
  },
  {
    name: "O'Conner's formula",
    value: "weight * (1 + 0.025 * reps)",
    calculate: (weight, reps) => weight * (1 + 0.025 * reps),
  },
];

export const defaultFormula = brzycki.value;

export const calculateOneRepMax = (
  formulaValue: string,
  weight: number,
  reps: number
) => {
  const formula =
    formulas.find(({ value }) => value === formulaValue) ?? brzycki;

  return Math.round(formula.calculate(weight, reps));
};
