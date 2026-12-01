// Boost-X entry runner (Node 22, standard library only).
// The entry is the four X posts themselves. This program only hands their
// addresses to the grader: it reads POSTS.json from the repository and places
// a copy in the output directory, then exits 0. Nothing it writes is scored.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const REPO_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(REPO_DIR, POSTS_FILE), 'utf8');
} catch (err) {
  fail(`cannot read ${POSTS_FILE} in ${REPO_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`${POSTS_FILE} is not valid JSON: ${(err as Error).message}`);
}

const entry = parsed as { posts?: unknown };
if (!Array.isArray(entry.posts) || entry.posts.length === 0 || entry.posts.length > 4) {
  fail(`${POSTS_FILE} must name 1 to 4 posts`);
}
for (const url of entry.posts) {
  if (typeof url !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\//.test(url)) {
    fail(`${POSTS_FILE} holds an entry that is not an X post URL`);
  }
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, POSTS_FILE), raw);
