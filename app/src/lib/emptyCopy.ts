export const EMPTY_FOLDER = "This folder is empty";
export const EMPTY_FOLDER_ACTION = "New note in this folder";
export const SEARCH_NO_MATCH = "No notes match that search.";
export const SEARCH_CLEAR = "Clear search";

export function emptyVaultHint(mod: "Cmd" | "Ctrl"): string {
  return `You can also press ${mod}+N. Notes are plain .md files.`;
}
