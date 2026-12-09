import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { entryIdToPath } from "./slug";

/**
 * Sitemap lastmod support (Node-only: imported by astro.config.mjs at build
 * time, never by page code). Post pages already display `updatedDate`; this
 * feeds the same value, falling back to `date`, into the sitemap so crawlers
 * see a per-post <lastmod> instead of none.
 *
 * Path derivation mirrors the posts glob loader + getPostSlug(): the entry
 * id is the path relative to src/content/posts, a frontmatter `slug`
 * overrides it, and each segment is slugified (entryIdToPath).
 */

export interface PostFrontmatterLike {
  /** Loader id: path relative to the posts dir, e.g. "series/part-1.md". */
  id: string;
  slug?: string;
  date?: unknown;
  updatedDate?: unknown;
}

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/** Extract the slug/date fields from raw markdown frontmatter. */
export function parsePostFrontmatter(content: string): {
  slug?: string;
  date?: string;
  updatedDate?: string;
} {
  const fields: { slug?: string; date?: string; updatedDate?: string } = {};
  if (!content.startsWith("---")) return fields;
  const end = content.indexOf("\n---", 3);
  const block = end === -1 ? content.slice(3) : content.slice(3, end);

  for (const line of block.split(/\r?\n/)) {
    const match = /^(slug|date|updatedDate):\s*(.+?)\s*$/.exec(line);
    if (!match) continue;
    const key = match[1] as "slug" | "date" | "updatedDate";
    if (fields[key] === undefined) fields[key] = stripQuotes(match[2]);
  }
  return fields;
}

function toIsoDate(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * Map of pathname (including the deploy base, trailing slash) to ISO
 * lastmod for every post with a parseable date. Posts without a usable
 * date are skipped, so serialize simply leaves those URLs unchanged.
 */
export function buildPostLastmodMap(
  posts: PostFrontmatterLike[],
  base = "/",
): Map<string, string> {
  const basePath = base === "/" ? "" : base.replace(/\/+$/, "");
  const map = new Map<string, string>();
  for (const post of posts) {
    const iso = toIsoDate(post.updatedDate ?? post.date);
    if (!iso) continue;
    const path = entryIdToPath({ id: post.slug ?? post.id });
    if (!path) continue;
    map.set(`${basePath}/${path}/`, iso);
  }
  return map;
}

function collectMarkdownFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...collectMarkdownFiles(full));
    else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) files.push(full);
  }
  return files;
}

/** Read every post under `postsDir` and build its pathname -> lastmod map. */
export function readPostLastmodMap(postsDir: string, base = "/"): Map<string, string> {
  const posts: PostFrontmatterLike[] = collectMarkdownFiles(postsDir).map((file) => {
    const id = relative(postsDir, file).split(sep).join("/");
    return { id, ...parsePostFrontmatter(readFileSync(file, "utf8")) };
  });
  return buildPostLastmodMap(posts, base);
}
