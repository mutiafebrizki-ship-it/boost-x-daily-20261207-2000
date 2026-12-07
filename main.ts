// main.ts — entrypoint for the boost-x-daily-20261207-2000 entry.
// The entry itself is up to four quote posts on X; this program only
// hands in their addresses. It reads POSTS.json from the repository
// root, checks that it names 1 to 4 X post URLs, and copies it into
// the output directory the grader provides via $MAKEFUN_OUTPUT_DIR.
// Node 22+, standard library only. It writes the same bytes on every
// run and exits 0 on success; a bad POSTS.json fails loudly so a
// broken list never reaches grading silently.
//
// Run it locally:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const postsPath = join(BOT_DIR, "POSTS.json");
const data = JSON.parse(readFileSync(postsPath, "utf8"));
if (!data || !Array.isArray(data.posts)) {
  throw new Error('POSTS.json must hold an object shaped {"posts": [...]}');
}
if (data.posts.length < 1 || data.posts.length > 4) {
  throw new Error(`POSTS.json must name 1 to 4 posts, got ${data.posts.length}`);
}
const postUrl =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/[0-9]+/;
for (const url of data.posts) {
  if (typeof url !== "string" || !postUrl.test(url)) {
    throw new Error(`not an X post URL: ${String(url)}`);
  }
}
// One post per pool post: the same address twice counts once, so refuse it.
const ids = data.posts.map((u) => u.match(/\/status\/([0-9]+)/)[1]);
if (new Set(ids).size !== ids.length) {
  throw new Error("POSTS.json names the same post twice");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(postsPath, join(OUTPUT_DIR, "POSTS.json"));
