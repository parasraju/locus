export function normalizeHeading(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function headingOffset(text: string, heading: string): number | null {
  const wanted = normalizeHeading(heading);
  if (!wanted) return null;
  const re = /^(#{1,6})[ \t]+([^\n]*)$/gm;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    const label = (match[2] ?? "").replace(/\r$/, "");
    if (normalizeHeading(label) === wanted) return match.index;
  }
  return null;
}
