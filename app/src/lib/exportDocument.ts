import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import { previewRehypePlugins, previewRemarkPlugins } from "./markdownBlocks.ts";
import { noteUrlTransform } from "./urlTransform.ts";

export const EXPORT_PROSE_CSS = `
:root {
  --color-locus-bg: #f7f8fa;
  --color-locus-surface: #ffffff;
  --color-locus-sidebar: #f3f4f6;
  --color-locus-ink: #1c1f26;
  --color-locus-ink-secondary: #3a4250;
  --color-locus-ink-muted: #5a6372;
  --color-locus-accent: #3b82f6;
  --color-locus-accent-text: #1d4ed8;
  --color-locus-border: #e3e6eb;
  --color-locus-warning: #9a6700;
  --color-locus-danger: #b42318;
  --color-locus-success: #0f7a45;
  --radius-locus-md: 8px;
}
body {
  margin: 0;
  background: var(--color-locus-bg);
  color: var(--color-locus-ink);
  font: 16px/1.7 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.locus-prose { max-width: 40rem; margin: 0 auto; padding: 40px 24px; }
.locus-prose h1 { font-size: 32px; line-height: 1.25; margin: 0 0 16px; }
.locus-prose h2 { font-size: 24px; line-height: 1.3; margin: 24px 0 8px; }
.locus-prose h3 { font-size: 20px; line-height: 1.35; margin: 20px 0 8px; }
.locus-prose p { margin: 0 0 12px; }
.locus-prose ul, .locus-prose ol { margin: 0 0 12px; padding-left: 1.4em; }
.locus-prose code { font-family: ui-monospace, "SFMono-Regular", Consolas, monospace; font-size: 0.92em; }
.locus-prose pre {
  background: var(--color-locus-surface);
  border: 1px solid var(--color-locus-border);
  border-radius: var(--radius-locus-md);
  padding: 12px 16px;
  overflow-x: auto;
}
.locus-prose blockquote {
  margin: 16px 0;
  padding-left: 12px;
  border-left: 2px solid var(--color-locus-border);
  color: var(--color-locus-ink-secondary);
}
.locus-prose table { border-collapse: collapse; width: 100%; margin: 16px 0; }
.locus-prose th, .locus-prose td { border-bottom: 1px solid var(--color-locus-border); padding: 8px 12px; text-align: left; }
.locus-prose a { color: var(--color-locus-accent-text); text-decoration: none; }
.locus-wikilink { text-decoration: underline dotted; }
.locus-wikilink-missing { color: var(--color-locus-danger); text-decoration-style: wavy; }
.locus-prose input[type="checkbox"] { margin-right: 8px; accent-color: var(--color-locus-accent); }
.locus-callout {
  border: 1px solid var(--color-locus-border);
  border-left-width: 3px;
  border-radius: var(--radius-locus-md);
  padding: 12px 16px;
  margin: 16px 0;
  background: var(--color-locus-surface);
}
.locus-callout-title { font-weight: 600; margin-bottom: 4px; }
.locus-callout-note { border-left-color: var(--color-locus-accent); }
.locus-callout-warning { border-left-color: var(--color-locus-warning); }
.locus-callout-danger { border-left-color: var(--color-locus-danger); }
.locus-callout-success { border-left-color: var(--color-locus-success); }
.locus-mermaid {
  background: var(--color-locus-surface);
  border: 1px solid var(--color-locus-border);
  border-radius: var(--radius-locus-md);
  padding: 16px;
  margin: 16px 0;
  overflow-x: auto;
}
.locus-mermaid svg { max-width: 100%; height: auto; }
`.trim();

export function exportStyles(katexCss: string): string {
  return `${EXPORT_PROSE_CSS}\n${katexCss}`;
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderNoteBody(markdown: string): string {
  return renderToStaticMarkup(
    React.createElement(ReactMarkdown, {
      remarkPlugins: previewRemarkPlugins,
      rehypePlugins: previewRehypePlugins(0),
      urlTransform: noteUrlTransform,
      components: {
        a: ({ href, children }) => {
          if (typeof href === "string" && href.startsWith("locus://")) {
            return React.createElement("a", { href: "#", className: "locus-wikilink" }, children);
          }
          if (typeof href === "string" && href.startsWith("http")) {
            return React.createElement("a", { href }, children);
          }
          return React.createElement("a", { href }, children);
        },
      },
      children: markdown,
    }),
  );
}

export async function replaceMermaidBlocks(
  html: string,
  renderDiagram: (code: string) => Promise<string | null>,
): Promise<string> {
  const pattern = /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g;
  let next = "";
  let last = 0;
  for (const match of html.matchAll(pattern)) {
    const index = match.index ?? 0;
    next += html.slice(last, index);
    const code = decodeHtml(match[1] ?? "");
    const svg = await renderDiagram(code);
    next += svg
      ? `<div class="locus-mermaid">${svg}</div>`
      : match[0];
    last = index + match[0].length;
  }
  return next + html.slice(last);
}

function decodeHtml(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

export function buildExportDocument(options: { title: string; body: string; css: string }): string {
  const css = options.css.replace(/<\/style/gi, "<\\/style");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeText(options.title)}</title>
<style>
${css}
</style>
</head>
<body>
<article class="locus-prose">
${options.body}
</article>
</body>
</html>
`;
}

export async function renderMermaidSvg(code: string): Promise<string | null> {
  try {
    const mermaid = (await import("mermaid")).default;
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral" });
    const id = `export-${Math.random().toString(36).slice(2, 10)}`;
    const rendered = await mermaid.render(id, code);
    return typeof rendered.svg === "string" ? rendered.svg : null;
  } catch {
    return null;
  }
}

export async function noteExportDocument(options: {
  markdown: string;
  title: string;
  css: string;
  renderDiagram?: (code: string) => Promise<string | null>;
}): Promise<string> {
  let body = renderNoteBody(options.markdown);
  if (options.renderDiagram) body = await replaceMermaidBlocks(body, options.renderDiagram);
  return buildExportDocument({ title: options.title, body, css: options.css });
}
