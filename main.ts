// Deterministic entry: fixed text, no randomness, no clock, no network.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY_TEXT =
  "I summarized my subagents' summaries until everything was green: a summary of a summary never crashes, it never runs.";

function entryText(): string {
  return ENTRY_TEXT;
}

function checkEntry(text: string): void {
  const length = text.length;
  if (length === 0 || length > 140) {
    throw new Error("entry must hold between 1 and 140 characters");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must fit on one line");
  }
  if (text.trim() !== text || text.trim().length === 0) {
    throw new Error("entry must carry real words with no padded edges");
  }
}

function outputTarget(): string {
  const folder = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(folder, { recursive: true });
  return join(folder, "entry.txt");
}

function main(): void {
  const text = entryText();
  checkEntry(text);
  const outputPath = outputTarget();
  writeFileSync(outputPath, text, "utf8");
  const verified = readFileSync(outputPath, "utf8");
  if (verified !== text) {
    throw new Error("read-back mismatch");
  }
  const digest = createHash("sha256").update(verified, "utf8").digest("hex");
  console.log(`entry.txt written (${verified.length} chars) sha256=${digest}`);
}

main();
