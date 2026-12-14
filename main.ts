import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SLUG = "boost-x-daily-20261213-2000";
const PREFIX = "https://x.com/Xiaoci001/status/";

function fail(message: string): never {
  throw new Error(message);
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  const raw = readFileSync(join(botDir, "POSTS.json"), "utf-8");
  const data: unknown = JSON.parse(raw);

  if (typeof data !== "object" || data === null || !("posts" in data)) {
    fail("POSTS.json must be an object with a posts array");
  }
  const posts = (data as { posts: unknown }).posts;
  if (!Array.isArray(posts)) {
    fail("posts must be an array");
  }
  if (posts.length !== 4) {
    fail(`posts must contain exactly 4 entries, got ${posts.length}`);
  }

  const seen = new Set<string>();
  for (const post of posts) {
    if (typeof post !== "string") {
      fail("each post must be a string URL");
    }
    if (post.includes("?") || post.includes("#")) {
      fail(
        `post URL must not contain a query string (?) or fragment (#): ${post}`,
      );
    }
    if (!post.startsWith(PREFIX)) {
      fail(`post must start with ${PREFIX}: ${post}`);
    }
    const statusId = post.slice(PREFIX.length);
    if (!/^\d{15,}$/.test(statusId)) {
      fail(`status id must be at least 15 digits: ${post}`);
    }
    if (seen.has(post)) {
      fail(`duplicate post: ${post}`);
    }
    seen.add(post);
  }

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, "POSTS.json"),
    JSON.stringify({ posts }, null, 2) + "\n",
    "utf-8",
  );

  console.log(
    `validated 4 quote posts for ${SLUG} and wrote POSTS.json to ${outputDir}`,
  );
}

main();
