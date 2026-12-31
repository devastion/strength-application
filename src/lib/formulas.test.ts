import { calculateOneRepMax, defaultFormula } from "./formulas";

describe("calculateOneRepMax", () => {
  // The formula strings are saved in users' localStorage and must keep working.
  test.each([
    ["weight * (36 / (37 - reps))", 164],
    ["weight * (1 + 0.0333 * reps)", 150],
    ["(100 * weight) / (101.3 - 2.67123 * reps)", 163],
    ["weight * reps ^ 0.1", 131],
    ["weight * (1 + 0.025 * reps)", 138],
  ])("%s", (formula, expected) => {
    expect(calculateOneRepMax(formula, 100, 15)).toBe(expected);
  });

  test("falls back to the default for an unknown formula", () => {
    expect(calculateOneRepMax("alert(1)", 100, 15)).toBe(
      calculateOneRepMax(defaultFormula, 100, 15)
    );
  });
});
