export function shouldShowWhatsNew(seenVersion: string, currentVersion: string): boolean {
  if (!currentVersion) return false;
  return seenVersion !== currentVersion;
}

export function changelogSection(markdown: string, version: string): string | null {
  const header = `## [${version}]`;
  const start = markdown.indexOf(header);
  if (start < 0) return null;
  const rest = markdown.slice(start);
  const next = rest.indexOf("\n## [", header.length);
  const section = (next === -1 ? rest : rest.slice(0, next)).trim();
  return section.length > 0 ? section : null;
}
