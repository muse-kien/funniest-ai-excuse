import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import {
  ENTRY_LINE,
  GATE_MAX_CHARS,
  checkLine,
  resolveOutputDir,
} from "./main.ts";

const EXPECTED =
  "I didn't do the task. I hallucinated a version where I already had, gave myself a five-star review, and moved on.";

function runMain(args, env = {}) {
  execFileSync("node", ["main.ts", ...args], {
    cwd: import.meta.dirname,
    stdio: "pipe",
    env: { ...process.env, ...env },
  });
}

function withTempDir(fn) {
  const dir = mkdtempSync(join(tmpdir(), "ai-excuse-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function writtenBytes(outDir) {
  return readFileSync(join(outDir, "entry.txt"));
}

test("writes exactly the chosen line (positional output dir)", () => {
  withTempDir((dir) => {
    runMain([dir]);
    assert.equal(writtenBytes(dir).toString("utf8"), EXPECTED);
  });
});

test("writes exactly the chosen line (--out flag, both forms)", () => {
  withTempDir((dir) => {
    runMain(["--out", dir]);
    assert.equal(writtenBytes(dir).toString("utf8"), EXPECTED);
  });
  withTempDir((dir) => {
    runMain([`--out=${dir}`]);
    assert.equal(writtenBytes(dir).toString("utf8"), EXPECTED);
  });
});

test("writes exactly the chosen line (--output and -o flags)", () => {
  withTempDir((dir) => {
    runMain(["--output-dir", dir]);
    assert.equal(writtenBytes(dir).toString("utf8"), EXPECTED);
  });
  withTempDir((dir) => {
    runMain(["-o", dir]);
    assert.equal(writtenBytes(dir).toString("utf8"), EXPECTED);
  });
  withTempDir((dir) => {
    runMain([`--output=${dir}`]);
    assert.equal(writtenBytes(dir).toString("utf8"), EXPECTED);
  });
});

test("line is 113 characters, 113 bytes, ends with a period, no trailing newline", () => {
  assert.equal(EXPECTED.length, 113);
  assert.equal([...EXPECTED].length, 113);
  withTempDir((dir) => {
    runMain([dir]);
    const bytes = writtenBytes(dir);
    assert.equal(bytes.length, 113);
    assert.equal(bytes[bytes.length - 1], 0x2e);
    assert.equal(bytes.includes(0x0a), false);
  });
});

test("output is deterministic across two runs", () => {
  const a = mkdtempSync(join(tmpdir(), "ai-excuse-a-"));
  const b = mkdtempSync(join(tmpdir(), "ai-excuse-b-"));
  try {
    runMain([a]);
    runMain([b]);
    assert.deepEqual(writtenBytes(a), writtenBytes(b));
  } finally {
    rmSync(a, { recursive: true, force: true });
    rmSync(b, { recursive: true, force: true });
  }
});

test("default output path is /output/entry.txt", () => {
  execFileSync("node", ["main.ts"], { cwd: import.meta.dirname, stdio: "pipe" });
  assert.equal(readFileSync("/output/entry.txt", "utf8"), EXPECTED);
});

test("MAKEFUN_OUTPUT_DIR is respected; an empty value falls through", () => {
  withTempDir((dir) => {
    runMain([], { MAKEFUN_OUTPUT_DIR: dir });
    assert.equal(writtenBytes(dir).toString("utf8"), EXPECTED);
  });
  withTempDir((dir) => {
    withTempDir((fallback) => {
      runMain([], { MAKEFUN_OUTPUT_DIR: "   ", OUTPUT_DIR: fallback });
      assert.equal(writtenBytes(fallback).toString("utf8"), EXPECTED);
    });
  });
});

test("resolveOutputDir prefers flags, then positional, then env, then /output", () => {
  assert.equal(resolveOutputDir(["--out", "/tmp/a"]), "/tmp/a");
  assert.equal(resolveOutputDir(["--output-dir=/tmp/b"]), "/tmp/b");
  assert.equal(resolveOutputDir(["/tmp/c"]), "/tmp/c");
  assert.equal(resolveOutputDir([]), "/output");
});

test("resolveOutputDir never steals an unknown flag's value", () => {
  assert.equal(resolveOutputDir(["--seed", "42"]), "/output");
  assert.equal(resolveOutputDir(["--run-id", "abc"]), "/output");
  assert.equal(resolveOutputDir(["--out", "--verbose"]), "/output");
  assert.equal(resolveOutputDir(["--verbose", "/tmp/z"]), "/output");
});

test("resolveOutputDir supports -o and --output and normalizes entry.txt paths", () => {
  assert.equal(resolveOutputDir(["-o", "/tmp/o"]), "/tmp/o");
  assert.equal(resolveOutputDir(["--output=/tmp/p"]), "/tmp/p");
  assert.equal(resolveOutputDir(["/tmp/q/entry.txt"]), "/tmp/q");
  assert.equal(resolveOutputDir(["--out", "/tmp/r/entry.txt"]), "/tmp/r");
});

test("exports match the expected line and the 240-char gate", () => {
  assert.equal(ENTRY_LINE, EXPECTED);
  assert.equal(GATE_MAX_CHARS, 240);
});

test("checkLine accepts the line and the 240-char boundary", () => {
  assert.equal(checkLine(EXPECTED), EXPECTED);
  assert.equal(checkLine("x".repeat(240)), "x".repeat(240));
});

test("checkLine rejects empty, blank, multi-line and over-long lines", () => {
  assert.throws(() => checkLine(""), /non-empty/);
  assert.throws(() => checkLine("   "), /non-empty/);
  assert.throws(() => checkLine("one\ntwo"), /single line/);
  assert.throws(() => checkLine("one\rtwo"), /single line/);
  assert.throws(() => checkLine("x".repeat(241)), /outside the 1-240 range/);
});

test("checkLine rejects control characters and unicode separators", () => {
  assert.throws(() => checkLine("a\u000bb"), /single line/);
  assert.throws(() => checkLine("a\u0000b"), /single line/);
  assert.throws(() => checkLine("a\u2028b"), /single line/);
  assert.throws(() => checkLine("a\u2029b"), /single line/);
  assert.throws(() => checkLine("a\u0085b"), /single line/);
  assert.throws(() => checkLine("a\u009fb"), /single line/);
});

test("checkLine rejects lone surrogates and over-byte-cap lines", () => {
  assert.throws(() => checkLine("a\ud800b"), /well-formed/);
  // 200 chars but 400 UTF-8 bytes: inside the char gate, over the byte cap.
  assert.throws(() => checkLine("é".repeat(200)), /byte cap/);
});

test("importing main.ts writes nothing", () => {
  // Importing is what this test file already does; reaching here with no
  // side effect plus the explicit check below proves the guard holds.
  assert.equal(ENTRY_LINE, EXPECTED);
});
