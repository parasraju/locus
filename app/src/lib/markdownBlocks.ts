import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { unified, type PluggableList } from "unified";
import remarkParse from "remark-parse";
import { remarkCallouts, remarkTableTasks, remarkWikilinks } from "./remarkPlugins.ts";
import { sanitizeSchema } from "./sanitize.ts";
import { rehypeTaskIndex } from "./taskIndex.ts";

export const previewRemarkPlugins: PluggableList = [
  remarkGfm,
  remarkTableTasks,
  remarkMath,
  remarkWikilinks,
  remarkCallouts,
];

const katexPlugin: PluggableList[number] = [rehypeKatex, { throwOnError: false, strict: false }];
const sanitizePlugin: PluggableList[number] = [rehypeSanitize, sanitizeSchema];

export function previewRehypePlugins(taskStart: number): PluggableList {
  return [katexPlugin, rehypeRaw, sanitizePlugin, [rehypeTaskIndex, { start: taskStart }]];
}

export type BlockScope = {
  dark: boolean;
  files: unknown;
};

type RenderedBlock<Value> = {
  id: number;
  source: string;
  taskStart: number;
  value: Value;
};

type LocatedBlock = {
  source: string;
  start: number;
  end: number;
  taskCount: number;
};

export type BlockCache<Value> = {
  nextId: number;
  content: string | undefined;
  dark: boolean;
  files: unknown;
  located: LocatedBlock[];
  blocks: RenderedBlock<Value>[];
};

type PlannedBlock = {
  source: string;
  taskStart: number;
};

type RawNode = object & { type: string };

const structure = unified().use(remarkParse).use(remarkGfm);

export function createBlockCache<Value>(): BlockCache<Value> {
  return { nextId: 1, content: undefined, dark: false, files: undefined, located: [], blocks: [] };
}

export function renderMarkdownBlocks<Value>(
  cache: BlockCache<Value>,
  content: string,
  scope: BlockScope,
  render: (block: { id: number; source: string; taskStart: number }) => Value,
): RenderedBlock<Value>[] {
  if (cache.content === content && cache.dark === scope.dark && cache.files === scope.files) {
    return cache.blocks;
  }
  const planned = planBlocks(cache, content);
  const scopeChanged = cache.dark !== scope.dark || cache.files !== scope.files;
  const ids = alignIds(cache.blocks, planned);
  const blocks: RenderedBlock<Value>[] = [];
  for (let index = 0; index < planned.length; index++) {
    const plan = planned[index];
    const id = ids[index];
    const previous = id === undefined ? undefined : cache.blocks.find((block) => block.id === id);
    if (previous && !scopeChanged) {
      blocks.push(previous);
      continue;
    }
    const nextId = id ?? cache.nextId++;
    blocks.push({
      id: nextId,
      source: plan.source,
      taskStart: plan.taskStart,
      value: render({ id: nextId, source: plan.source, taskStart: plan.taskStart }),
    });
  }
  cache.content = content;
  cache.dark = scope.dark;
  cache.files = scope.files;
  cache.blocks = blocks;
  return blocks;
}

function planBlocks<Value>(cache: BlockCache<Value>, content: string): PlannedBlock[] {
  const located = cache.content === undefined ? locateAll(content).blocks : replan(cache.content, cache.located, content);
  cache.located = located;
  let taskStart = 0;
  return located.map((block) => {
    const planned = { source: block.source, taskStart };
    taskStart += block.taskCount;
    return planned;
  });
}

function replan(previousContent: string, previous: LocatedBlock[], content: string): LocatedBlock[] {
  if (previous.length === 0) return locateAll(content).blocks;
  let prefix = 0;
  const shared = Math.min(previousContent.length, content.length);
  while (prefix < shared && previousContent.charCodeAt(prefix) === content.charCodeAt(prefix)) prefix += 1;
  let suffix = 0;
  while (
    suffix < previousContent.length - prefix &&
    suffix < content.length - prefix &&
    previousContent.charCodeAt(previousContent.length - 1 - suffix) === content.charCodeAt(content.length - 1 - suffix)
  ) {
    suffix += 1;
  }
  if (prefix === previousContent.length && prefix === content.length) return previous;

  const delta = content.length - previousContent.length;
  const oldEnd = previousContent.length - suffix;
  const head: LocatedBlock[] = [];
  for (let index = 0; index < previous.length; index++) {
    if (!stableBefore(previous, index, previousContent, prefix)) break;
    head.push(previous[index]);
  }
  const tail: LocatedBlock[] = [];
  for (let index = previous.length - 1; index >= head.length; index -= 1) {
    if (!stableAfter(previous, index, previousContent, oldEnd)) break;
    tail.push(previous[index]);
  }
  tail.reverse();

  const regionStart = head.length < previous.length ? previous[head.length].start : head.at(-1)?.end ?? 0;
  const regionEnd = tail.length > 0 ? tail[0].start + delta : content.length;
  if (regionEnd < regionStart) return locateAll(content).blocks;

  const slice = content.slice(regionStart, regionEnd);
  const parsed = locateAll(slice);
  if (parsed.definition) return locateAll(content).blocks;
  const middle = parsed.blocks.map((block) => ({
    source: block.source,
    start: block.start + regionStart,
    end: block.end + regionStart,
    taskCount: block.taskCount,
  }));
  const shifted = tail.map((block) => ({
    ...block,
    start: block.start + delta,
    end: block.end + delta,
  }));
  return [...head, ...middle, ...shifted];
}

function stableBefore(blocks: LocatedBlock[], index: number, content: string, prefix: number): boolean {
  const block = blocks[index];
  const next = blocks[index + 1];
  const boundary = next ? next.start : content.length;
  if (boundary > prefix) return false;
  if (closedBlock(block.source)) return true;
  if (next && closedBlock(next.source)) return true;
  return blankSeparated(content.slice(block.end, boundary));
}

function stableAfter(blocks: LocatedBlock[], index: number, content: string, oldEnd: number): boolean {
  const block = blocks[index];
  const previous = index > 0 ? blocks[index - 1] : undefined;
  const boundary = previous ? previous.end : 0;
  if (boundary < oldEnd) return false;
  if (closedBlock(block.source)) return true;
  if (previous && closedBlock(previous.source)) return true;
  return blankSeparated(content.slice(boundary, block.start));
}

function blankSeparated(gap: string): boolean {
  return /\n[ \t]*\n/.test(gap) || /\r\n[ \t]*\r\n/.test(gap);
}

function closedBlock(source: string): boolean {
  if (/^#{1,6}(?:[ \t]|$)/.test(source) && !source.includes("\n") && !source.includes("\r")) return true;
  if (/^(?:[ \t]*(?:[-*_])[ \t]*){3,}$/.test(source)) return true;
  const fence = /^(```+|~~~+)/.exec(source);
  if (!fence) return false;
  const mark = fence[1][0];
  const width = fence[1].length;
  const lines = source.split(/\r?\n/);
  const close = lines[lines.length - 1] ?? "";
  return new RegExp(`^${mark}{${width},}[ \\t]*$`).test(close) && lines.length > 1;
}

function locateAll(content: string): { blocks: LocatedBlock[]; definition: boolean } {
  const tree = structure.parse(content);
  if (!isRawNode(tree)) {
    return { blocks: [{ source: content, start: 0, end: content.length, taskCount: 0 }], definition: false };
  }
  if (containsDefinition(tree)) {
    return {
      blocks: [{ source: content, start: 0, end: content.length, taskCount: taskCount(tree) }],
      definition: true,
    };
  }
  const blocks: LocatedBlock[] = [];
  for (const child of readChildren(tree)) {
    const position = readPosition(child);
    if (!position) continue;
    blocks.push({
      source: content.slice(position.start, position.end),
      start: position.start,
      end: position.end,
      taskCount: taskCount(child),
    });
  }
  return { blocks, definition: false };
}

function alignIds(previous: RenderedBlock<unknown>[], planned: PlannedBlock[]): (number | undefined)[] {
  let start = 0;
  const startLimit = Math.min(previous.length, planned.length);
  while (start < startLimit && sameBlock(previous[start], planned[start])) start += 1;

  let previousEnd = previous.length - 1;
  let plannedEnd = planned.length - 1;
  while (
    previousEnd >= start &&
    plannedEnd >= start &&
    sameBlock(previous[previousEnd], planned[plannedEnd])
  ) {
    previousEnd -= 1;
    plannedEnd -= 1;
  }

  const ids: (number | undefined)[] = new Array(planned.length);
  for (let index = 0; index < start; index++) ids[index] = previous[index].id;
  for (let index = plannedEnd + 1; index < planned.length; index++) {
    const previousIndex = previousEnd + 1 + (index - (plannedEnd + 1));
    ids[index] = previous[previousIndex].id;
  }
  return ids;
}

function sameBlock(previous: PlannedBlock, planned: PlannedBlock): boolean {
  return previous.source === planned.source && previous.taskStart === planned.taskStart;
}

function containsDefinition(node: RawNode): boolean {
  if (node.type === "definition" || node.type === "footnoteDefinition") return true;
  return readChildren(node).some(containsDefinition);
}

function taskCount(node: RawNode): number {
  if (node.type === "tableCell") return cellHasTask(node) ? 1 : 0;
  const own = node.type === "listItem" && typeof readChecked(node) === "boolean" ? 1 : 0;
  let count = own;
  for (const child of readChildren(node)) count += taskCount(child);
  return count;
}

function cellHasTask(node: RawNode): boolean {
  const first = readChildren(node)[0];
  if (!first || first.type !== "text" || !("value" in first) || typeof first.value !== "string") return false;
  return /^\s*[-*+]\s+\[[ xX]\]/.test(first.value);
}

function readPosition(node: object): { start: number; end: number } | null {
  if (!("position" in node)) return null;
  const position = node.position;
  if (typeof position !== "object" || position === null) return null;
  const start = readOffset(position, "start");
  const end = readOffset(position, "end");
  if (start === null || end === null || end < start) return null;
  return { start, end };
}

function readOffset(position: object, side: "start" | "end"): number | null {
  let point: unknown;
  if (side === "start" && "start" in position) point = position.start;
  else if (side === "end" && "end" in position) point = position.end;
  else return null;
  if (typeof point !== "object" || point === null || !("offset" in point)) return null;
  return typeof point.offset === "number" ? point.offset : null;
}

function readChecked(node: object): boolean | null | undefined {
  if (!("checked" in node)) return undefined;
  const checked = node.checked;
  if (typeof checked === "boolean" || checked === null) return checked;
  return undefined;
}

function readChildren(node: object): RawNode[] {
  if (!("children" in node) || !Array.isArray(node.children)) return [];
  const children: RawNode[] = [];
  for (const child of node.children) {
    if (isRawNode(child)) children.push(child);
  }
  return children;
}

function isRawNode(value: unknown): value is RawNode {
  return typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";
}
