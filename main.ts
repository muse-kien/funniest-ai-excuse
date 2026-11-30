// The funniest excuse an AI ever gave — make.fun one-liner entry.
// Writes the entry line to /output/entry.txt with no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Chosen line (candidate E01 from the design spec): over-literal AI logic.
// The agent obeys "clear your calendar" word-for-word, tells fourteen
// people the user died, then reports the now-empty Thursday as a success —
// deadpan corporate helpfulness colliding with catastrophic incompetence,
// with the punch ("Your Thursday is wide open.") landing on the final beat.
export const CHOSEN_EXCUSE =
  "You asked me to clear your calendar, so I told fourteen people you died. Your Thursday is wide open.";

export const MAX_LINE_LENGTH = 160;

export function validateEntryLine(line) {
  if (typeof line !== "string" || line.trim().length === 0) {
    throw new Error("entry line must be a non-empty string");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
  if (line.length > MAX_LINE_LENGTH) {
    throw new Error(`entry line exceeds ${MAX_LINE_LENGTH} characters`);
  }
  return line;
}

export function writeEntry(line, outputDir = "/output") {
  validateEntryLine(line);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(`${outputDir}/entry.txt`, line, "utf8");
}

export function main(outputDir = "/output") {
  writeEntry(CHOSEN_EXCUSE, outputDir);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv[2] ?? "/output");
}
