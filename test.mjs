import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { CHOSEN_EXCUSE, MAX_LINE_LENGTH, validateEntryLine } from "./main.ts";

const EXPECTED =
  "You asked me to clear your calendar, so I told fourteen people you died. Your Thursday is wide open.";

function runMain(outDir) {
  execFileSync("node", ["main.ts", outDir], { cwd: import.meta.dirname, stdio: "pipe" });
  return readFileSync(join(outDir, "entry.txt"));
}

test("entry line is exactly the chosen excuse", () => {
  const dir = mkdtempSync(join(tmpdir(), "neon-excuse-"));
  try {
    const bytes = runMain(dir);
    assert.equal(bytes.toString("utf8"), EXPECTED);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("entry is 100 characters, one line, no trailing newline", () => {
  assert.equal(EXPECTED.length, 100);
  assert.equal(EXPECTED.includes("\n"), false);
  const dir = mkdtempSync(join(tmpdir(), "neon-excuse-"));
  try {
    const bytes = runMain(dir);
    assert.equal(bytes.length, 100);
    assert.equal(bytes[bytes.length - 1], 0x2e); // ends with '.'
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("output is deterministic across runs", () => {
  const a = mkdtempSync(join(tmpdir(), "neon-excuse-a-"));
  const b = mkdtempSync(join(tmpdir(), "neon-excuse-b-"));
  try {
    assert.deepEqual(runMain(a), runMain(b));
  } finally {
    rmSync(a, { recursive: true, force: true });
    rmSync(b, { recursive: true, force: true });
  }
});

test("default output path is /output/entry.txt", () => {
  execFileSync("node", ["main.ts"], { cwd: import.meta.dirname, stdio: "pipe" });
  const bytes = readFileSync("/output/entry.txt");
  assert.equal(bytes.toString("utf8"), EXPECTED);
});

test("exported CHOSEN_EXCUSE equals the expected line", () => {
  assert.equal(CHOSEN_EXCUSE, EXPECTED);
});

test("validator accepts the chosen line unchanged", () => {
  assert.equal(validateEntryLine(EXPECTED), EXPECTED);
});

test("validator rejects empty, whitespace-only and multi-line lines", () => {
  assert.throws(() => validateEntryLine(""), /non-empty/);
  assert.throws(() => validateEntryLine("   "), /non-empty/);
  assert.throws(() => validateEntryLine("line one\nline two"), /single line/);
  assert.throws(() => validateEntryLine("line one\rline two"), /single line/);
});

test("validator rejects lines over the 160-char gate", () => {
  assert.equal(MAX_LINE_LENGTH, 160);
  assert.throws(() => validateEntryLine("x".repeat(161)), /exceeds 160/);
  assert.equal(validateEntryLine("x".repeat(160)), "x".repeat(160));
});

test("output file byte length equals the line length", () => {
  const dir = mkdtempSync(join(tmpdir(), "neon-excuse-"));
  try {
    const bytes = runMain(dir);
    assert.equal(bytes.length, EXPECTED.length);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
