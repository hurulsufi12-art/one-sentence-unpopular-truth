// One Sentence, One Unpopular Truth entry.
// Writes one sentence (1-200 chars, UTF-8) to /output/entry.txt.
// Stdlib only: no network, no environment reads, no external files.
import { mkdirSync, writeFileSync } from "node:fs";

const TRUTH =
  "People don't put their phones face-down at dinner to be polite; they do it so they can check it without you seeing.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", TRUTH, "utf8");
