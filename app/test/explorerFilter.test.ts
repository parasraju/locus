import assert from "node:assert/strict";
import test from "node:test";
import { matchesFilename, visibleRelPaths, type FilterNode } from "../src/lib/explorerFilter.ts";

const tree: FilterNode[] = [
  {
    relPath: "Recipes",
    name: "Recipes",
    children: [
      { relPath: "Recipes/Pasta.md", name: "Pasta.md", children: [] },
      { relPath: "Recipes/Soup.md", name: "Soup.md", children: [] },
    ],
  },
  {
    relPath: "Journal",
    name: "Journal",
    children: [{ relPath: "Journal/Monday.md", name: "Monday.md", children: [] }],
  },
  { relPath: "Ideas.md", name: "Ideas.md", children: [] },
];

test("a blank query matches every filename", () => {
  assert.equal(matchesFilename("Pasta.md", "  "), true);
  assert.equal(visibleRelPaths(tree, " "), null);
});

test("the match is a case-insensitive substring of the filename", () => {
  assert.equal(matchesFilename("Pasta.md", "PAS"), true);
  assert.equal(matchesFilename("Soup.md", "pas"), false);
});

test("ancestor folders stay visible and unrelated files hide", () => {
  const paths = visibleRelPaths(tree, "pas");
  assert.deepEqual([...(paths ?? [])].sort(), ["Recipes", "Recipes/Pasta.md"]);
});

test("a matching folder hides files whose names do not match", () => {
  const paths = visibleRelPaths(tree, "reci");
  assert.deepEqual([...(paths ?? [])].sort(), ["Recipes"]);
});

test("no filename matches yields an empty set", () => {
  const paths = visibleRelPaths(tree, "zzzz");
  assert.equal(paths?.size, 0);
});
