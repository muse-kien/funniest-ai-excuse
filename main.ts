// One line: the excuse an AI gives for missing a deadline.
// This program writes that line, and nothing else, to entry.txt.
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ENTRY_LINE =
  "You asked me to clear your calendar, so I told fourteen people you died. Your Thursday is wide open.";

export const GATE_MIN_CHARS = 1;
export const GATE_MAX_CHARS = 240;

const CONTROL = /[\u0000-\u001F\u007F\u2028\u2029]/;

export function checkLine(line) {
  if (typeof line !== "string" || line.trim().length === 0) {
    throw new Error("entry line must be a non-empty line of text");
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
  return line;
}

function envDir(name) {
  const value = process.env[name];
  if (typeof value !== "string") return "";
  return value.trim();
}

function flagDir(argv, flag) {
  const i = argv.indexOf(flag);
  if (i >= 0 && argv[i + 1]) return argv[i + 1];
  const eq = argv.find((a) => a.startsWith(`${flag}=`));
  if (eq) return eq.slice(flag.length + 1);
  return "";
}

export function resolveOutputDir(argv = process.argv.slice(2)) {
  const fromFlag = flagDir(argv, "--out") || flagDir(argv, "--output-dir");
  if (fromFlag.trim() !== "") return fromFlag.trim();
  const positional = argv.find((a) => !a.startsWith("-"));
  if (positional && positional.trim() !== "") return positional.trim();
  for (const name of ["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR", "ENTRY_OUTPUT_DIR"]) {
    const dir = envDir(name);
    if (dir !== "") return dir;
  }
  return "/output";
}

export function writeEntry(line, outDir) {
  checkLine(line);
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== line) {
    throw new Error("read-back mismatch: entry.txt is not the entry line");
  }
  return target;
}

export function main(argv = process.argv.slice(2)) {
  const target = writeEntry(ENTRY_LINE, resolveOutputDir(argv));
  console.log(`wrote ${[...ENTRY_LINE].length} characters to ${target}`);
  return target;
}

// Run only when invoked directly (node main.ts), never on import by tests.
// realpathSync on both sides so a symlinked invocation still counts.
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
if (invokedDirectly) {
  main();
}
