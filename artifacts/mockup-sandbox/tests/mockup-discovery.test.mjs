import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { glob } from "tinyglobby";

test("Canvas discovers nested TSX mockups and excludes private files and folders", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "mockup-discovery-"));
  try {
    const files = [
      "src/components/mockups/Home.tsx",
      "src/components/mockups/nested/Detail.tsx",
      "src/components/mockups/_Hidden.tsx",
      "src/components/mockups/_private/Hidden.tsx",
      "src/components/mockups/nested/_private/Hidden.tsx",
      "src/components/mockups/nested/_Helper.tsx",
      "src/components/mockups/notes.ts",
      "src/components/Outside.tsx",
    ];
    for (const file of files) {
      await mkdir(path.dirname(path.join(root, file)), { recursive: true });
      await writeFile(path.join(root, file), "");
    }
    assert.deepEqual((await glob("src/components/mockups/**/*.tsx", {
      cwd: root,
      ignore: ["**/_*/**", "**/_*.tsx"],
      expandDirectories: false,
    })).sort(), files.slice(0, 2).sort());
    assert.deepEqual(await glob("src/components/absent/**/*.tsx", {
      cwd: root, expandDirectories: false,
    }), []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
