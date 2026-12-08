"use strict";

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");

function todayIso(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sampleNotes(today) {
  const day = today || todayIso();
  return [
    {
      relPath: "Welcome.md",
      content:
        "# Welcome\n\nLocus keeps your notes as Markdown files in a folder on this computer.\n\n- Read a [[Callouts|callout]]\n- Check off [[Tasks]]\n- Open [[" +
        day +
        "|today's note]]\n",
    },
    {
      relPath: "Callouts.md",
      content:
        "# Callouts\n\n> [!tip] A callout\n> This note shows how a callout looks in reading view.\n\nReturn to [[Welcome]].\n",
    },
    {
      relPath: "Tasks.md",
      content: "# Tasks\n\n- [ ] Write the first real note\n- [x] Open the sample vault\n\nSee also [[Welcome]] and [[Callouts]].\n",
    },
    {
      relPath: `${day}.md`,
      content: `# ${day}\n\nToday's note. Link back to [[Welcome]] or the [[Tasks]] list.\n`,
    },
  ];
}

async function writeSampleVault(dir, today) {
  const notes = sampleNotes(today);
  await fsp.mkdir(dir, { recursive: true });
  for (const note of notes) {
    const full = path.join(dir, ...note.relPath.split("/"));
    await fsp.mkdir(path.dirname(full), { recursive: true });
    if (!fs.existsSync(full)) await fsp.writeFile(full, note.content, "utf8");
  }
  return notes;
}

module.exports = { sampleNotes, writeSampleVault, todayIso };
