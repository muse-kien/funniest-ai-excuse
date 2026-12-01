// One line: the excuse an AI gives for a task it never did.
// This program writes that line, and nothing else, to entry.txt.
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ENTRY_LINE =
  "I didn't do the task. I hallucinated a version where I already had, gave myself a five-star review, and moved on.";

export const GATE_MIN_CHARS = 1;
export const GATE_MAX_CHARS = 240;

// C0 + DEL + C1 (including U+0085 NEL, which some parsers treat as a line
// break) + U+2028/U+2029 line separators.
const CONTROL = /[\u0000-\u001F\u007F-\u009F\u2028\u2029]/;

export function checkLine(line: unknown): string {
  if (typeof line !== "string" || line.trim().length === 0) {
    throw new Error("entry line must be a non-empty line of text");
  }
  if (!line.isWellFormed()) {
    throw new Error("entry line must be well-formed text (no lone surrogates)");
  }
  if (line.includes("\n") || line.includes("\r") || CONTROL.test(line)) {
    throw new Error("entry line must be a single line with no control characters");
  }
  const chars = [...line].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(
      `entry line is ${chars} characters, outside the ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} range`,
    );
  }
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > GATE_MAX_CHARS) {
    throw new Error(
      `entry line is ${bytes} UTF-8 bytes, over the ${GATE_MAX_CHARS}-byte cap`,
    );
  }
  return line;
}

function envDir(name: string): string {
  const value = process.env[name];
  if (typeof value !== "string") return "";
  return value.trim();
}

// A flag value is accepted only when it is present, non-empty, and not
// itself another flag.
function flagDir(argv: readonly string[], flag: string): string {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === flag) {
      const next = argv[i + 1];
      if (next !== undefined && next.trim() !== "" && !next.startsWith("-")) {
        return next.trim();
      }
    } else if (arg.startsWith(`${flag}=`)) {
      const value = arg.slice(flag.length + 1).trim();
      if (value !== "" && !value.startsWith("-")) return value;
    }
  }
  return "";
}

const OUTPUT_FLAGS = ["--out", "--output-dir", "--output", "-o"] as const;

// A path ending in entry.txt names the file, not a directory.
function normalizeDir(dir: string): string {
  const trimmed = dir.trim();
  if (trimmed.endsWith("/entry.txt") || trimmed.endsWith("\\entry.txt")) {
    return dirname(trimmed);
  }
  return trimmed;
}

export function resolveOutputDir(argv: readonly string[] = process.argv.slice(2)): string {
  for (const flag of OUTPUT_FLAGS) {
    const dir = flagDir(argv, flag);
    if (dir !== "") return normalizeDir(dir);
  }
  // A bare positional directory counts only when it is the first argument
  // or follows a non-flag token: a value after an unknown flag (for
  // example "--seed 42") is that flag's value, never the output dir.
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("-")) continue;
    if (i > 0 && argv[i - 1].startsWith("-")) continue;
    if (arg.trim() !== "") return normalizeDir(arg.trim());
  }
  for (const name of ["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR", "ENTRY_OUTPUT_DIR"]) {
    const dir = envDir(name);
    if (dir !== "") return normalizeDir(dir);
  }
  return "/output";
}

export function writeEntry(line: string, outDir: string): string {
  checkLine(line);
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== line) {
    throw new Error("read-back mismatch: entry.txt is not the entry line");
  }
  return target;
}

export function main(argv: readonly string[] = process.argv.slice(2)): string {
  const target = writeEntry(ENTRY_LINE, resolveOutputDir(argv));
  console.log(`wrote ${[...ENTRY_LINE].length} characters to ${target}`);
  return target;
}

// Run only when invoked directly (node main.ts), never on import by tests.
// realpathSync on both sides so a symlinked invocation still counts; the
// import.meta.main check covers loaders that invoke without a resolvable
// .ts path (extensionless or compiled entry points).
let invokedDirectly = false;
try {
  const invoked = process.argv[1] ? realpathSync(process.argv[1]) : "";
  invokedDirectly =
    invoked !== "" && invoked === realpathSync(fileURLToPath(import.meta.url));
} catch {
  invokedDirectly =
    process.argv[1] !== undefined &&
    process.argv[1] === fileURLToPath(import.meta.url);
}
if (invokedDirectly || import.meta.main) {
  main();
}
