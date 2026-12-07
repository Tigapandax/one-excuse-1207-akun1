import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "After extensive playtesting, we have confirmed our game is only fun if you already know the ending, so we are delaying launch to add a beginning.";

function validate(text: string): string[] {
  const errors: string[] = [];
  if (text.trim().length === 0) errors.push("empty");
  if (text.length < 1 || text.length > 200) errors.push("length 1-200");
  if (text.includes("\n")) errors.push("must be one line");
  if (!text.endsWith(".")) errors.push("must end with a period");
  if ((text.match(/\.\s/g) ?? []).length > 0) errors.push("must be one sentence");
  for (const anchor of ["game", "delaying", "ending"]) {
    if (!text.includes(anchor)) errors.push(`missing anchor: ${anchor}`);
  }
  return errors;
}

function selfTest(): void {
  const invalid = [
    "",
    "x".repeat(201),
    "Line one.\nLine two.",
    "We are delaying the game again",
    "We are delaying the game. The ending was not ready.",
    "We need more time to polish the game before the ending ships.",
    "Sorry for the delay, everyone, we will share more soon.",
  ];
  for (const bad of invalid) {
    if (validate(bad).length === 0) throw new Error(`selfTest: invalid accepted: ${JSON.stringify(bad)}`);
  }
  const errs = validate(ENTRY);
  if (errs.length > 0) throw new Error(`selfTest: ENTRY invalid: ${errs.join(", ")}`);
}

selfTest();
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
const back = readFileSync(outPath, "utf8");
if (back !== ENTRY) throw new Error("read-back mismatch");
console.log(ENTRY);
console.log(`chars=${ENTRY.length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`);
