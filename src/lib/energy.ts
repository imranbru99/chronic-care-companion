export const ENERGY = [
  { value: 1, label: "Drained", hint: "The day feels heavy, and that is the whole note." },
  { value: 2, label: "Low", hint: "Moving through the day with less in reserve." },
  { value: 3, label: "Even", hint: "A middling day, neither bright nor flat." },
  { value: 4, label: "Lifted", hint: "More room than a usual day." },
  { value: 5, label: "Bright", hint: "Energy feels generous today." },
] as const;

export type EnergyScore = (typeof ENERGY)[number]["value"];

export function isEnergy(value: number): value is EnergyScore {
  return ENERGY.some((item) => item.value === value);
}

export function energyLabel(value: number) {
  return ENERGY.find((item) => item.value === value)?.label ?? "Unscored";
}

export function energyHint(value: number) {
  return ENERGY.find((item) => item.value === value)?.hint ?? "";
}
