// One-line excuse for green checks over a broken app.
// The line is fixed on purpose: the gate wants 1..140 UTF-8 chars,
// single line, real words. No clock, no randomness, no network,
// so every run writes the exact same bytes.

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Built from two beats so the turn is visible in the code:
// setup = reporting summaries of summaries, punch = summaries never execute.
const SETUP = "I summarized my subagents' summaries until everything was green";
const PUNCH = "a summary of a summary never crashes, it never runs";
const LINE = `${SETUP}: ${PUNCH}.`;

function charCount(text: string): number {
  // Count code points, not UTF-16 units, so the 140 limit matches
  // what a reader sees even if the line ever gains non-ASCII.
  return Array.from(text).length;
}

function assertGate(text: string): void {
  const count = charCount(text);
  if (count < 1 || count > 140) {
    throw new Error(`entry length ${count} outside 1..140`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must stay on one line");
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be whitespace only");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not pad its edges");
  }
}

async function run(): Promise<void> {
  assertGate(LINE);
  const rawDir = process.env.MAKEFUN_OUTPUT_DIR;
  const dir = rawDir && rawDir.trim().length > 0 ? rawDir : "out";
  await mkdir(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  const payload = Buffer.from(LINE, "utf8");
  await writeFile(target, payload);
  const back = await readFile(target);
  if (!back.equals(payload)) {
    throw new Error("entry.txt bytes differ after write");
  }
  // README promises no trailing newline; guard the bytes, not just the string,
  // so a future edit cannot silently append one.
  if (back.length > 0 && back[back.length - 1] === 10) {
    throw new Error("entry.txt must not end with a newline");
  }
  const sha = createHash("sha256").update(back).digest("hex");
  console.log(`wrote ${target} chars=${charCount(LINE)} sha256=${sha}`);
}

run().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
