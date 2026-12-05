import { memo, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { ReactElement, ReactNode } from "react";
import { findNote, type NoteFile } from "./resolveNote";
import { wikilinkHrefTarget } from "./wikilinkTarget";
import { noteUrlTransform } from "./urlTransform";
import { previewRehypePlugins, previewRemarkPlugins, renderMarkdownBlocks, createBlockCache } from "./markdownBlocks";
import type { BlockCache } from "./markdownBlocks";

interface MarkdownViewProps {
  content: string;
  reading?: boolean;
  files?: readonly NoteFile[];
  onOpenNote?: (target: string) => void;
  onTaskToggle?: (offset: number, checked: boolean) => void;
  dark?: boolean;
  className?: string;
}

type Handlers = {
  onOpenNote?: (target: string) => void;
  onTaskToggle?: (offset: number, checked: boolean) => void;
};

type HandlerRef = { readonly current: Handlers };

function MermaidBlock({ code, dark }: { code: string; dark: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: dark ? "dark" : "neutral",
        });
        const id = `mm-${Math.random().toString(36).slice(2, 10)}`;
        const { svg } = await mermaid.render(id, code);
        if (!cancelled && ref.current) {
          const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
          const errNode = doc.querySelector("parsererror");
          if (errNode) {
            setError("Invalid SVG from Mermaid");
          } else {
            ref.current.innerHTML = "";
            ref.current.appendChild(doc.documentElement);
          }
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, dark]);

  if (error) {
    return <div className="locus-mermaid locus-mermaid-error">Mermaid: {error}</div>;
  }
  return <div ref={ref} className="locus-mermaid" />;
}

function readTaskIndex(node: { properties?: object } | undefined): number {
  const properties = node?.properties;
  if (!properties || !("dataTaskIndex" in properties)) return -1;
  const raw = properties.dataTaskIndex;
  return typeof raw === "number" ? raw : -1;
}

const PreviewBlock = memo(function PreviewBlock({
  source,
  taskStart,
  dark,
  files,
  handlers,
}: {
  source: string;
  taskStart: number;
  dark: boolean;
  files?: readonly NoteFile[];
  handlers: HandlerRef;
}) {
  return (
    <ReactMarkdown
      remarkPlugins={previewRemarkPlugins}
      rehypePlugins={previewRehypePlugins(taskStart)}
      urlTransform={noteUrlTransform}
      components={{
        a: ({ href, children }) => {
          if (typeof href === "string" && href.startsWith("locus://")) {
            const target = wikilinkHrefTarget(href);
            const note = target.split("#")[0] ?? target;
            const missing = files ? findNote(files, note) === null : false;
            return (
              <a
                href="#"
                className={`locus-wikilink underline decoration-dotted${missing ? " locus-wikilink-missing" : ""}`}
                onClick={(event) => {
                  event.preventDefault();
                  handlers.current.onOpenNote?.(target);
                }}
              >
                {children}
              </a>
            );
          }
          if (typeof href === "string" && href.startsWith("http")) {
            return (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            );
          }
          return <a href={href}>{children}</a>;
        },
        input: ({ node, checked, disabled: _disabled, ...rest }) => {
          const index = readTaskIndex(node);
          return (
            <input
              {...rest}
              type="checkbox"
              checked={checked}
              disabled={false}
              className="align-middle"
              onChange={(event) => {
                if (index >= 0) handlers.current.onTaskToggle?.(index, event.target.checked);
              }}
            />
          );
        },
        code: ({ inline, className, children }: { inline?: boolean; className?: string; children?: ReactNode }) => {
          const lang = /language-([\w-]+)/.exec(className ?? "")?.[1];
          if (!inline && lang === "mermaid") {
            return <MermaidBlock code={String(children ?? "").replace(/\n$/, "")} dark={dark} />;
          }
          return <code className={className}>{children}</code>;
        },
      }}
    >
      {source}
    </ReactMarkdown>
  );
});

export function MarkdownView({
  content,
  reading,
  files,
  onOpenNote,
  onTaskToggle,
  dark = false,
  className,
}: MarkdownViewProps) {
  const handlers = useRef<Handlers>({ onOpenNote, onTaskToggle });
  handlers.current = { onOpenNote, onTaskToggle };
  const cache = useRef<BlockCache<ReactElement>>(null);
  if (cache.current === null) cache.current = createBlockCache<ReactElement>();
  const blocks = renderMarkdownBlocks(cache.current, content, { dark, files }, (block) => (
    <PreviewBlock
      key={block.id}
      source={block.source}
      taskStart={block.taskStart}
      dark={dark}
      files={files}
      handlers={handlers}
    />
  ));

  return (
    <div className={`locus-prose ${reading ? "reading" : ""} ${className ?? ""}`}>
      {blocks.map((block) => block.value)}
    </div>
  );
}
