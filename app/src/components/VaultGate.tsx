import { useEffect, useState } from "react";
import { api } from "../api";
import { vaultErrorMessage, type VaultFailureKind } from "../lib/vaultError";
import { FolderOpen, FolderPlus, History, X } from "lucide-react";
import icon from "../assets/icon.png";

interface VaultGateProps {
  onOpenVault: (path: string) => void;
  openError?: { path: string; message: string; kind: VaultFailureKind } | null;
  onForget?: (path: string) => void;
  firstRun?: boolean;
}

export function VaultGate({ onOpenVault, openError, onForget, firstRun = false }: VaultGateProps) {
  const [recents, setRecents] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [parentPath, setParentPath] = useState<string | null>(null);

  useEffect(() => {
    api().vault.recent().then(setRecents).catch(() => {});
  }, []);

  async function openFolder() {
    setBusy("pick");
    try {
      const folder = await api().vault.pickFolder();
      if (folder) onOpenVault(folder);
    } catch (e) {
      setError(vaultErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function pickParent() {
    const folder = await api().vault.pickFolder();
    if (folder) setParentPath(folder);
  }

  async function createVault() {
    if (!parentPath || !createName.trim()) return;
    setBusy("create");
    try {
      const path = await api().vault.create(parentPath, createName.trim());
      onOpenVault(path);
    } catch (e) {
      setError(vaultErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function startSample() {
    setBusy("sample");
    setError(null);
    try {
      const folder = await api().vault.pickFolder();
      if (!folder) return;
      await api().vault.seedSample(folder);
      onOpenVault(folder);
    } catch (e) {
      setError(vaultErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function removeRecent(p: string) {
    await api().vault.removeRecent(p);
    setRecents((r) => r.filter((x) => x !== p));
  }

  if (firstRun) {
    return (
      <div className="locus-anim-fade flex h-full items-center justify-center bg-locus-bg px-6">
        <div className="locus-anim-rise w-full max-w-md">
          <div className="flex flex-col items-center text-center">
            <img src={icon} alt="Locus" className="h-14 w-14 rounded-locus-xl border border-locus-border" draggable={false} />
            <h1 className="mt-5 text-[28px] font-semibold tracking-tight text-locus-ink">Welcome to Locus</h1>
            <p className="mt-2 max-w-sm text-locus-body text-locus-ink-muted">
              A quiet place for Markdown notes that stay in a folder on this computer. Open one you already have, or start from a few sample notes.
            </p>
          </div>
          <div className="mt-8 flex flex-col gap-2">
            <button
              className="flex h-12 items-center justify-center gap-2 rounded-locus-md bg-locus-accent text-locus-input font-semibold text-locus-on-accent transition-colors duration-150 hover:bg-locus-accent-hover disabled:opacity-50"
              onClick={openFolder}
              disabled={busy !== null}
            >
              <FolderOpen size={17} />
              {busy === "pick" ? "Opening…" : "Open an existing folder"}
            </button>
            <button
              className="flex h-12 items-center justify-center gap-2 rounded-locus-md border border-locus-border bg-locus-surface text-locus-input font-semibold text-locus-ink transition-colors hover:bg-locus-surface-hover disabled:opacity-50"
              onClick={startSample}
              disabled={busy !== null}
            >
              <FolderPlus size={17} />
              {busy === "sample" ? "Creating…" : "Start with sample notes"}
            </button>
          </div>
          {(error || openError) && (
            <div role="alert" className="mt-4 rounded-locus-md border border-locus-danger/40 bg-locus-danger/10 p-2 text-locus-ui text-locus-danger">
              <p>{openError?.message ?? error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="locus-anim-fade flex h-full items-center justify-center bg-locus-bg px-6">
      <div className="locus-anim-rise w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <img
            src={icon}
            alt="Locus"
            className="h-14 w-14 rounded-locus-xl border border-locus-border"
            draggable={false}
          />
          <h1 className="mt-5 text-[28px] font-semibold tracking-tight text-locus-ink">Locus</h1>
          <p className="mt-2 max-w-sm text-locus-body text-locus-ink-muted">
            Fast, local-first Markdown knowledge workspace. Your notes are plain files on disk.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2">
          <button
            className="flex h-12 items-center justify-center gap-2 rounded-locus-md bg-locus-accent text-locus-input font-semibold text-locus-on-accent transition-colors duration-150 hover:bg-locus-accent-hover disabled:opacity-50"
            onClick={openFolder}
            disabled={busy !== null}
          >
            <FolderOpen size={17} />
            {busy === "pick" ? "Opening…" : "Open folder as vault"}
          </button>
          <button
            className="flex h-12 items-center justify-center gap-2 rounded-locus-md border border-locus-border bg-locus-surface text-locus-input font-semibold text-locus-ink transition-colors hover:bg-locus-surface-hover"
            onClick={() => setCreateOpen(true)}
          >
            <FolderPlus size={17} />
            Create a new vault
          </button>
        </div>

        {createOpen && (
          <div className="locus-anim-rise mt-4 rounded-locus-lg border border-locus-border bg-locus-surface p-4">
            <div className="flex items-center gap-2">
              <input
                className="h-10 flex-1 rounded-locus-md border border-locus-border bg-locus-bg px-3 text-locus-body text-locus-ink"
                placeholder="Vault name"
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && createVault()}
                autoFocus
              />
              <button
                className="h-10 rounded-locus-md border border-locus-border px-3 text-locus-ui text-locus-ink-secondary transition-colors hover:bg-locus-surface-hover"
                onClick={pickParent}
              >
                {parentPath ? "Change" : "Choose location"}
              </button>
            </div>
            {parentPath && (
              <p className="mt-2 truncate text-locus-meta text-locus-ink-muted" title={parentPath}>
                {parentPath}
              </p>
            )}
            <button
              className="mt-3 h-10 w-full rounded-locus-md bg-locus-accent text-locus-body font-semibold text-locus-on-accent transition-colors hover:bg-locus-accent-hover disabled:opacity-50"
              disabled={!parentPath || !createName.trim() || busy !== null}
              onClick={createVault}
            >
              {busy === "create" ? "Creating…" : "Create vault"}
            </button>
          </div>
        )}

        {recents.length > 0 && (
          <div className="mt-8">
            <div className="locus-section-label px-0">
              <History size={12} />
              Recent vaults
            </div>
            <ul className="mt-2 flex flex-col gap-1">
              {recents.map((p) => (
                <li key={p} className="group flex items-center gap-2">
                  <button
                    className="flex-1 truncate rounded-locus-md px-3 py-2 text-left text-locus-body text-locus-ink-secondary transition-colors hover:bg-locus-surface-hover hover:text-locus-ink"
                    title={p}
                    onClick={() => onOpenVault(p)}
                  >
                    {p}
                  </button>
                  <button
                    className="hidden text-locus-ink-muted hover:text-locus-danger group-hover:inline group-focus-within:inline"
                    onClick={() => removeRecent(p)}
                    title="Forget this vault (files are untouched)"
                    aria-label="Forget this vault (files are untouched)"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(error || openError) && (
          <div role="alert" className="mt-4 rounded-locus-md border border-locus-danger/40 bg-locus-danger/10 p-2 text-locus-ui text-locus-danger">
            <p>{openError?.message ?? error}</p>
            {openError?.kind === "missing" && (
              <div className="mt-2">
                <p className="text-locus-ink-secondary">Files on disk are not touched.</p>
                <button
                  type="button"
                  className="mt-2 text-locus-ui font-medium text-locus-accent-text"
                  onClick={() => onForget?.(openError.path)}
                >
                  Forget this vault
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
