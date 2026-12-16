export interface DiffPart {
  type: "same" | "added" | "removed";
  text: string;
}

/** Word-level difference between two texts, for the accept/discard view. */
export function diffWords(before: string, after: string): DiffPart[] {
  const a = before.trim().length ? before.trim().split(/\s+/) : [];
  const b = after.trim().length ? after.trim().split(/\s+/) : [];
  // Longest common subsequence table.
  const table: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const row = table[i];
      if (!row) continue;
      row[j] =
        a[i] === b[j]
          ? (table[i + 1]?.[j + 1] ?? 0) + 1
          : Math.max(table[i + 1]?.[j] ?? 0, row[j + 1] ?? 0);
    }
  }
  const parts: DiffPart[] = [];
  const push = (type: DiffPart["type"], word: string) => {
    const last = parts[parts.length - 1];
    if (last && last.type === type) last.text += ` ${word}`;
    else parts.push({ type, text: word });
  };
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const wa = a[i] ?? "";
    const wb = b[j] ?? "";
    if (wa === wb) {
      push("same", wa);
      i++;
      j++;
    } else if ((table[i + 1]?.[j] ?? 0) >= (table[i]?.[j + 1] ?? 0)) {
      push("removed", wa);
      i++;
    } else {
      push("added", wb);
      j++;
    }
  }
  while (i < a.length) push("removed", a[i++] ?? "");
  while (j < b.length) push("added", b[j++] ?? "");
  return parts;
}
