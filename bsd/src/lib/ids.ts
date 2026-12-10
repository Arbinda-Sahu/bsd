/** Next zero-padded code, ignoring non-numeric suffixes such as BSD-ADMIN. */
export function nextPaddedCode(existing: string[], prefix: string) {
  let max = 0;
  for (const code of existing) {
    if (!code.startsWith(prefix)) continue;
    const n = Number(code.slice(prefix.length));
    if (Number.isInteger(n) && n > max) max = n;
  }
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

export function cloudinaryUrl(value: unknown) {
  if (value == null || value === "") return null;
  const s = String(value).trim();
  if (!s.startsWith("https://res.cloudinary.com/") || s.length > 600) return null;
  return s;
}
