"use strict";

function headingTexts(content) {
  const texts = [];
  let fence = null;
  for (const raw of String(content ?? "").split("\n")) {
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const mark = fenceMatch[1][0];
      if (!fence) fence = mark;
      else if (fence === mark) fence = null;
      continue;
    }
    if (fence) continue;
    const match = /^(#{1,6})\s+(.+)$/.exec(line);
    if (match) texts.push(match[2].trim());
  }
  return texts;
}

function singleHeadingRename(before, after) {
  const oldTexts = headingTexts(before);
  const newTexts = headingTexts(after);
  if (oldTexts.length !== newTexts.length) return null;
  const changes = [];
  for (let i = 0; i < oldTexts.length; i += 1) {
    if (oldTexts[i] !== newTexts[i]) changes.push({ from: oldTexts[i], to: newTexts[i] });
  }
  if (changes.length !== 1) return null;
  return changes[0];
}

function noteRefs(relPath) {
  const stem = String(relPath).replace(/\.md$/i, "");
  const base = stem.split("/").pop() || stem;
  if (base.toLowerCase() === stem.toLowerCase()) return [stem];
  return [stem, base];
}

function fenceRanges(content) {
  const ranges = [];
  const re = /^ {0,3}(`{3,}|~{3,}).*$/gm;
  let open = null;
  let match = re.exec(content);
  while (match) {
    const mark = match[1][0];
    if (!open) open = { mark, start: match.index };
    else if (open.mark === mark) {
      ranges.push([open.start, match.index + match[0].length]);
      open = null;
    }
    match = re.exec(content);
  }
  return ranges;
}

function inFence(ranges, index) {
  return ranges.some(([start, end]) => index >= start && index < end);
}

function rewriteHeadingLinksInContent(content, refs, from, to) {
  const refSet = new Set(refs.map((ref) => ref.toLowerCase()));
  const ranges = fenceRanges(content);
  return content.replace(/\[\[([^\]\n]+)\]\]/g, (full, inner, offset) => {
    if (inFence(ranges, offset)) return full;
    const pipe = inner.indexOf("|");
    const target = (pipe >= 0 ? inner.slice(0, pipe) : inner).trim();
    const alias = pipe >= 0 ? inner.slice(pipe) : "";
    const hash = target.indexOf("#");
    if (hash < 0) return full;
    const note = target.slice(0, hash).trim();
    const heading = target.slice(hash + 1).trim();
    if (heading !== from || !refSet.has(note.toLowerCase())) return full;
    return `[[${note}#${to}${alias}]]`;
  });
}

async function applySavedHeadings({ relPath, previous, next, entries, readNote, writeNote }) {
  if (typeof previous !== "string" || typeof next !== "string") return 0;
  if (!String(relPath).toLowerCase().endsWith(".md")) return 0;
  const rename = singleHeadingRename(previous, next);
  if (!rename) return 0;
  const refs = noteRefs(relPath);
  let count = 0;
  for (const entry of entries) {
    if (!entry || entry.isDir) continue;
    if (!String(entry.name || "").toLowerCase().endsWith(".md")) continue;
    if (entry.relPath === relPath) continue;
    const content = await readNote(entry.relPath);
    if (typeof content !== "string") continue;
    const updated = rewriteHeadingLinksInContent(content, refs, rename.from, rename.to);
    if (updated === content) continue;
    await writeNote(entry.relPath, updated);
    count += 1;
  }
  return count;
}

module.exports = {
  headingTexts,
  singleHeadingRename,
  rewriteHeadingLinksInContent,
  applySavedHeadings,
};
