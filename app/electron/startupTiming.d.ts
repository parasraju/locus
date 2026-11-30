export type Milliseconds = number & { readonly __brand: "Milliseconds" };

export function monotonicNow(): Milliseconds;

export function elapsedMs(start: Milliseconds): Milliseconds;

export interface VaultOpenTiming {
  readonly windowMs: Milliseconds;
  readonly settingsMs: Milliseconds;
  readonly walkVaultMs: Milliseconds;
  readonly watcherMs: Milliseconds;
  readonly vaultOpenMs: Milliseconds;
  readonly fileCount: number;
}

export function formatVaultOpenTiming(timing: VaultOpenTiming): string;

export function formatFirstNoteTiming(firstNoteMs: Milliseconds): string;
