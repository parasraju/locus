function decodePart(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function wikilinkHrefTarget(href: string): string {
  const rest = href.startsWith("locus://") ? href.slice("locus://".length) : href;
  const hash = rest.indexOf("#");
  const note = decodePart(hash >= 0 ? rest.slice(0, hash) : rest);
  if (hash < 0) return note;
  return `${note}#${decodePart(rest.slice(hash + 1))}`;
}
