const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const INLINE_TAG = /(^|[^\p{L}\p{N}_/#])#([\p{L}\p{N}_][\p{L}\p{N}_/-]*)/gu;

function cleanTagToken(raw: string): string {
  let token = raw.trim();
  if (
    (token.startsWith('"') && token.endsWith('"')) ||
    (token.startsWith("'") && token.endsWith("'"))
  ) {
    token = token.slice(1, -1).trim();
  }
  if (token.startsWith("#")) token = token.slice(1);
  return token.replace(/\/+$/g, "").trim();
}

function frontmatterTags(content: string): string[] {
  const match = content.match(FRONTMATTER);
  if (!match) return [];
  const lines = match[1].split(/\r?\n/);
  const tags: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const found = lines[i].match(/^tags:\s*(.*)$/);
    if (!found) continue;
    const rest = found[1].trim();
    if (!rest || rest === "|" || rest === ">" || rest === "|-" || rest === ">-") {
      for (let j = i + 1; j < lines.length; j++) {
        const item = lines[j].match(/^\s+-\s+(.+?)\s*$/);
        if (!item) break;
        const token = cleanTagToken(item[1]);
        if (token) tags.push(token);
      }
      continue;
    }
    const inner = rest.startsWith("[") ? rest.replace(/^\[/, "").replace(/\]\s*$/, "") : rest;
    for (const part of inner.split(",")) {
      const token = cleanTagToken(part);
      if (token) tags.push(token);
    }
  }
  return tags;
}

function maskNonTags(text: string): string {
  const blank = (block: string) => block.replace(/[^\n\r]/g, " ");
  return text
    .replace(/```[\s\S]*?```/g, blank)
    .replace(/`[^`\n]*`/g, blank)
    .replace(/https?:\/\/[^\s<>)\]]+/gi, blank);
}

export function extractTags(content: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  const add = (tag: string) => {
    const cleaned = tag.replace(/\/+$/g, "");
    if (!cleaned || seen.has(cleaned)) return;
    seen.add(cleaned);
    tags.push(cleaned);
  };
  for (const tag of frontmatterTags(content)) add(tag);
  const fenced = content.match(FRONTMATTER);
  const body = fenced ? content.slice(fenced[0].length) : content;
  const masked = maskNonTags(body);
  INLINE_TAG.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = INLINE_TAG.exec(masked))) add(match[2]);
  return tags;
}
