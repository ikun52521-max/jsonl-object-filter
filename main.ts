// JSONL object filter for Node 22.
// Reads the single /input/<id>.in file and writes /output/<id>.out,
// keeping only lines that parse as a top-level JSON object, byte for byte.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inputDir = "/input";
const outputDir = "/output";

function main(): void {
  const names = readdirSync(inputDir).filter((n) => n.endsWith(".in"));
  if (names.length === 0) {
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(outputDir + "/output.out", Buffer.alloc(0));
    return;
  }
  const name = names[0];
  const id = name.slice(0, -3);
  const data = readFileSync(inputDir + "/" + name);
  // Kept lines are pushed as slices of the original buffer, so their bytes
  // (padding, CR before LF, escapes, key order, duplicate keys) survive
  // untouched; nothing is ever re-serialized. A line ends at LF and
  // nowhere else: a CR is an ordinary byte of its line, and a final line
  // with no LF still counts and gains one LF on output. An empty file has
  // no lines and yields an empty output file, which is always written
  // even when nothing passes.
  const kept: Buffer[] = [];
  const newline = Buffer.from([0x0a]);
  let start = 0;
  for (let i = 0; i <= data.length; i++) {
    const atEnd = i === data.length;
    if (!atEnd && data[i] !== 0x0a) continue;
    if (atEnd && start === data.length) break;
    const line = data.subarray(start, i);
    start = i + 1;
    if (isObjectLine(line)) {
      kept.push(line);
      kept.push(newline);
    }
    if (atEnd) break;
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputDir + "/" + id + ".out", Buffer.concat(kept));
}

// JSON white space is exactly space, tab, CR and LF (RFC 8259). Inside a
// single line the LF is the terminator, so only the other three can appear
// as padding. Any other byte beside the value (NBSP, form feed, U+2028,
// NUL, ...) makes the line malformed, and JSON.parse rejects those itself.
function isJsonSpace(byte: number): boolean {
  return byte === 0x20 || byte === 0x09 || byte === 0x0d;
}

// A line can only be a top-level object when its first non-space byte is
// "{" and its last non-space byte is "}". That cheap byte scan lets us skip
// JSON.parse entirely for arrays, strings, numbers, literals, blank lines
// and most malformed lines, which keeps the 20 MB case fast. Lines that
// pass the scan still go through JSON.parse, whose grammar matches
// RFC 8259 exactly: duplicate keys, "__proto__" keys, huge numbers,
// 1e400, lone surrogate escapes and 1,000-deep nesting all parse, while
// trailing commas, single quotes, raw control characters in strings,
// bad escapes and a second value on the line all throw.
function couldBeObject(line: Buffer): boolean {
  let lo = 0;
  let hi = line.length - 1;
  while (lo <= hi && isJsonSpace(line[lo])) lo++;
  while (hi >= lo && isJsonSpace(line[hi])) hi--;
  if (lo > hi) return false;
  return line[lo] === 0x7b && line[hi] === 0x7d;
}

function isObjectLine(line: Buffer): boolean {
  if (!couldBeObject(line)) return false;
  const text = line.toString("utf8");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return false;
  }
  // typeof null is "object" and arrays are objects too; both are dropped.
  // The check deliberately avoids value.constructor, which an object with
  // a "constructor" key would shadow.
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

main();
