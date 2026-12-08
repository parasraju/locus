import assert from "node:assert/strict";
import test from "node:test";
import {
  EMPTY_FOLDER,
  EMPTY_FOLDER_ACTION,
  SEARCH_CLEAR,
  SEARCH_NO_MATCH,
  emptyVaultHint,
} from "../src/lib/emptyCopy.ts";

test("empty vault, empty folder, and search copy stay distinct", () => {
  assert.match(emptyVaultHint("Ctrl"), /Ctrl\+N/);
  assert.match(emptyVaultHint("Ctrl"), /plain \.md files/);
  assert.match(emptyVaultHint("Cmd"), /Cmd\+N/);
  assert.equal(EMPTY_FOLDER, "This folder is empty");
  assert.equal(EMPTY_FOLDER_ACTION, "New note in this folder");
  assert.match(SEARCH_NO_MATCH, /nothing|no notes/i);
  assert.equal(SEARCH_CLEAR, "Clear search");
  assert.notEqual(EMPTY_FOLDER, "Start writing");
  assert.notEqual(emptyVaultHint("Ctrl"), EMPTY_FOLDER);
});
