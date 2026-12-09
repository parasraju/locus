import { useEffect, useRef } from "react";
import { chordFor, SHORTCUT_GROUPS, shortcutGroupLabel, shortcutsInGroup, type ShortcutOs } from "../lib/shortcuts";
import { modPlatform, shortcutLabel } from "../lib/modKey";

interface ShortcutsPanelProps {
  open: boolean;
  onClose: () => void;
}

function shortcutOs(platform: string): ShortcutOs {
  if (/mac/i.test(platform)) return "mac";
  if (/linux/i.test(platform)) return "linux";
  return "windows";
}

export function ShortcutsPanel(props: ShortcutsPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!props.open) return;
    closeRef.current?.focus();
  }, [props.open]);

  useEffect(() => {
    if (!props.open) return;
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      props.onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props.open, props.onClose]);

  if (!props.open) return null;
  const platformName = typeof navigator === "undefined" ? "" : navigator.platform;
  const os = shortcutOs(platformName);
  const platform = modPlatform(platformName);

  return (
    <div
      className="locus-anim-fade fixed inset-0 z-50 flex items-center justify-center bg-locus-overlay p-4"
      onClick={props.onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        className="locus-anim-pop flex max-h-[min(640px,100%)] w-full max-w-xl flex-col overflow-hidden rounded-locus-xl border border-locus-border bg-locus-surface p-4 shadow-locus-pop"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-locus-ui font-semibold text-locus-ink">Keyboard shortcuts</h2>
          <button
            ref={closeRef}
            type="button"
            className="rounded-locus-md px-2 py-1 text-locus-ui text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
            onClick={props.onClose}
          >
            Close
          </button>
        </div>
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
          {SHORTCUT_GROUPS.map((group) => (
            <section key={group} className="mb-4 last:mb-0">
              <h3 className="locus-section-label px-0">{shortcutGroupLabel(group)}</h3>
              <ul className="mt-1 flex flex-col">
                {shortcutsInGroup(group).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-1">
                    <span className="text-locus-ui text-locus-ink">{item.title}</span>
                    <kbd className="locus-kbd">{shortcutLabel(chordFor(item, os), platform)}</kbd>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
