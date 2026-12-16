/** "4.3" */
export const score = (value: number) => value.toFixed(1);

/** "+0.3", "−0.3" or "0.0" — with a true minus sign. */
export function signed(value: number) {
  const rounded = Math.round(value * 10) / 10;
  if (rounded > 0) return `+${rounded.toFixed(1)}`;
  if (rounded < 0) return `−${Math.abs(rounded).toFixed(1)}`;
  return "0.0";
}

export const firstName = (name: string) => name.split(" ")[0] ?? name;
