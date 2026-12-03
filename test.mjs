// Tests for the One Sentence, One Unpopular Truth entry.
// Gate (from RULES.txt): /output/entry.txt is UTF-8 text of 1 to 200
// characters, not only white space. The entry is one sentence.
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const draftsDir = join(here, "..", "drafts");
const mainTs = join(here, "main.ts");

let passed = 0;
let failed = 0;
function check(name, ok) {
  if (ok) {
    passed++;
    console.log("PASS", name);
  } else {
    failed++;
    console.log("FAIL", name);
  }
}

// The gate, as the sealed scorer applies it.
function gateValid(text) {
  if (typeof text !== "string") return false;
  if (text.length < 1 || text.length > 200) return false;
  if (text.trim().length === 0) return false;
  return true;
}

// One sentence: exactly one terminal period, at the end, no other
// sentence-ending punctuation inside.
function oneSentence(text) {
  if (!text.endsWith(".")) return false;
  const body = text.slice(0, -1);
  return !/[.?!]/.test(body);
}

const draftFiles = [
  "d1-phone-boredom.txt",
  "d2-subscription.txt",
  "d3-comments.txt",
  "d4-office.txt",
  "d5-phone-dinner.txt",
  "spare-one-thing.txt",
];
for (const f of draftFiles) {
  const t = readFileSync(join(draftsDir, f), "utf8");
  check(`${f} gate 1-200 chars (${t.length})`, gateValid(t));
  check(`${f} is exactly one sentence`, oneSentence(t));
  check(`${f} is not a platitude/advice`, !/^(you should|never|always|remember to)/i.test(t));
}

// Edge cases for the gate.
check("edge: empty string rejected", !gateValid(""));
check("edge: 201 chars rejected", !gateValid("x".repeat(201)));
check("edge: 200 chars accepted", gateValid("x".repeat(200)));
check("edge: whitespace-only rejected", !gateValid("   \n\t  "));
check("edge: two sentences rejected", !oneSentence("First truth. Second truth."));
check("edge: no terminal period rejected", !oneSentence("A truth without a period"));

// main.ts: stdlib-only, no dynamic code, writes exactly the draft.
const src = readFileSync(mainTs, "utf8");
check("main.ts has no Function", !/\bFunction\s*\(/.test(src));
check("main.ts has no eval", !/\beval\s*\(/.test(src));
check("main.ts has no require", !/\brequire\s*\(/.test(src));
check("main.ts has no child_process", !src.includes("child_process"));
check("main.ts imports only node:fs", (() => {
  const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
  return imports.length > 0 && imports.every((i) => i === "node:fs");
})());

// main.ts runs and writes exactly the D5 text (its current draft).
mkdirSync("/output", { recursive: true });
execFileSync("node", [mainTs], { stdio: "pipe", timeout: 15000 });
const out = readFileSync("/output/entry.txt", "utf8");
const d5 = readFileSync(join(draftsDir, "d5-phone-dinner.txt"), "utf8");
check("main.ts writes exactly the D5 text", out === d5);
check("output passes the gate", gateValid(out));
check("output is exactly one sentence", oneSentence(out));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
