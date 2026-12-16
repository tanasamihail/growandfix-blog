#!/usr/bin/env node
/**
 * Import WordPress content into the Bitdoze Astro theme.
 *
 * Two sources:
 *   node scripts/import-wordpress.mjs export.xml          # official WXR export
 *   node scripts/import-wordpress.mjs --scrape            # read the live site
 *
 * Both write:
 *   src/content/posts/<post-name>.md   with `slug` = original WordPress path
 *   src/content/pages/<page>.md        for legal pages the theme does not own
 *   src/assets/images/imported/        downloaded images
 *
 * Flags: --dry-run, --only=<slug>
 */

import { XMLParser } from "fast-xml-parser";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";
import * as cheerio from "cheerio";
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, "src/content/posts");
const PAGES_DIR = path.join(ROOT, "src/content/pages");
const ASSETS_DIR = path.join(ROOT, "src/assets/images/imported");

const AUTHOR_ID = process.env.WP_AUTHOR_ID || "misho";
const SITE = (process.env.WP_SITE || "https://growandfix.com").replace(/\/+$/, "");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const scrapeMode = args.includes("--scrape");
const onlyArg = args.find((a) => a.startsWith("--only="))?.split("=")[1];
const input = args.find((a) => !a.startsWith("--"));

/** Posts that appear in the homepage "Editor's picks" grid. */
const FEATURED = new Set(
  (process.env.WP_FEATURED ||
    "garden-yard/anthbot-m9-review,home-diy/best-air-purifiers-for-pet-hair,smart-home/zigbee-vs-wifi-vs-matter")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);

/** Routes the Astro theme owns; imported WordPress pages must not shadow them. */
const RESERVED = new Set([
  "about", "authors", "blog", "categories", "contact", "guides", "search", "series", "tags",
]);

/** First path segment of old post URLs -> display category (matches WordPress). */
const CATEGORY_LABELS = {
  "smart-home": "Smart Home",
  "home-diy": "Home & DIY",
  "garden-yard": "Garden & Yard",
  "tools-gear": "Tools & Gear",
  news: "News",
};

/* ------------------------------------------------------------------ helpers */

const toArray = (value) => (value === undefined ? [] : Array.isArray(value) ? value : [value]);
const collapse = (value = "") => decodeEntities(String(value)).replace(/\s+/g, " ").trim();
const yaml = (value) => JSON.stringify(value);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const named = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’",
  ldquo: "“", rdquo: "”", copy: "©", reg: "®", trade: "™",
  euro: "€", pound: "£", times: "×", middot: "·", deg: "°",
};

function decodeEntities(value = "") {
  return String(value).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      return String.fromCodePoint(parseInt(entity.slice(2), 16));
    }
    if (entity.startsWith("#")) return String.fromCodePoint(parseInt(entity.slice(1), 10));
    return named[entity] ?? match;
  });
}

const exists = async (file) => {
  try { await access(file); return true; } catch { return false; }
};

const sanitizeFileName = (name) =>
  name.normalize("NFKD").replace(/[^\w.\-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase();

function truncate(value, max = 158) {
  const text = collapse(value).replace(/\[[^\]]*\]/g, "").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : max).trim()}…`;
}

function textFromHtml(html = "") {
  const prose = String(html)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|figure|figcaption|table|ul|ol)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return collapse(prose);
}

const pathFromLink = (link) => new URL(link).pathname.replace(/^\/+|\/+$/g, "");

/* ------------------------------------------------------------- image loader */

const imageCache = new Map();

async function fetchImage(url) {
  const clean = url.split("?")[0];
  if (!clean) return null;
  if (imageCache.has(clean)) return imageCache.get(clean);

  const fileName = sanitizeFileName(path.basename(decodeURIComponent(clean))) || "image.jpg";
  const target = path.join(ASSETS_DIR, fileName);

  if (await exists(target)) {
    imageCache.set(clean, fileName);
    return fileName;
  }
  if (dryRun) {
    imageCache.set(clean, fileName);
    return fileName;
  }

  try {
    const response = await fetch(clean, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; GrowAndFix migration)" },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    await mkdir(ASSETS_DIR, { recursive: true });
    await writeFile(target, buffer);
    imageCache.set(clean, fileName);
    return fileName;
  } catch (error) {
    console.warn(`  ! image failed (${error.message}): ${clean}`);
    imageCache.set(clean, null);
    return null;
  }
}

/* ------------------------------------------------------- HTML -> Markdown */

function makeTurndown() {
  const service = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
    strongDelimiter: "**",
    hr: "---",
  });

  service.use(gfm);
  service.remove(["script", "style", "noscript"]);

  service.addRule("figure", {
    filter: "figure",
    replacement: (content) => `\n\n${content.trim()}\n\n`,
  });
  service.addRule("figcaption", {
    filter: "figcaption",
    replacement: (content) => (content.trim() ? `\n\n*${content.trim()}*\n\n` : ""),
  });
  service.addRule("iframe", {
    filter: "iframe",
    replacement: (_content, node) => {
      const src = node.getAttribute("src") || "";
      if (!src) return "";
      return `\n\n<iframe src="${src}" title="Video" loading="lazy" allowfullscreen></iframe>\n\n`;
    },
  });
  service.addRule("emptyBlocks", {
    filter: (node) =>
      ["div", "span", "section"].includes(node.nodeName.toLowerCase()) &&
      !node.textContent.trim() &&
      !node.querySelector("img, iframe, video"),
    replacement: () => "",
  });

  return service;
}

const turndown = makeTurndown();

async function htmlToMarkdown(html) {
  if (!html) return { markdown: "", firstImage: null };

  let prepared = String(html)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\u00a0/g, " ")
    // Lazy-loaded images: promote data-src to src.
    .replace(/<img\b([^>]*?)data-src="([^"]+)"([^>]*?)>/gi, (match, pre, src, post) =>
      /\bsrc="/i.test(match) ? match : `<img${pre}src="${src}"${post}>`,
    )
    .replace(/<br\s*\/?>/gi, "<br>");

  const images = [...prepared.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  let firstImage = null;

  for (const tag of images) {
    const src = /src="([^"]+)"/i.exec(tag)?.[1];
    if (!src) continue;
    const absolute = src.startsWith("http") ? src : new URL(src, `${SITE}/`).href;
    const fileName = await fetchImage(absolute);
    if (!fileName) continue;
    if (!firstImage) {
      firstImage = { fileName, alt: /alt="([^"]*)"/i.exec(tag)?.[1] || "" };
    }
    prepared = prepared.replace(tag, tag.replace(src, `../../assets/images/imported/${fileName}`));
  }

  let markdown = turndown.turndown(prepared);

  // Rewrite absolute site links to root-relative so preview and production
  // both work, and drop tracking parameters.
  markdown = markdown
    .replace(new RegExp(`\\(${SITE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/([^)\\s]*)`, "g"), "(/$1")
    .replace(/\]\((https?:\/\/[^)\s]*?)\?utm_[^)\s]*\)/g, "]($1)")
    // WordPress-only styling hooks on passthrough HTML carry no CSS here.
    .replace(/\sclass="[^"]*"/g, "")
    .replace(/\sstyle="[^"]*"/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^(\s*)[-*]\s{2,}/gm, "$1- ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\u00a0/g, " ")
    .trim();

  return { markdown, firstImage };
}

/* ------------------------------------------------------------------ writers */

const written = [];
const skipped = [];

async function importPost(post) {
  const slug = pathFromLink(post.link);

  if (onlyArg && !slug.includes(onlyArg)) return;

  const { markdown, firstImage } = await htmlToMarkdown(post.html);

  let imageFile = null;
  let imageAlt = "";

  if (post.featuredImageUrl) {
    imageFile = await fetchImage(post.featuredImageUrl);
    imageAlt = post.featuredImageAlt || "";
  }
  if (!imageFile && firstImage) {
    imageFile = firstImage.fileName;
    imageAlt = imageAlt || firstImage.alt;
  }

  const description =
    collapse(post.description || "") || truncate(textFromHtml(post.html)) || post.title;

  const lines = [
    "---",
    `title: ${yaml(post.title)}`,
    `description: ${yaml(description)}`,
    `date: ${post.date}`,
  ];
  if (post.modified && post.modified !== post.date) lines.push(`updatedDate: ${post.modified}`);
  if (imageFile) {
    lines.push(`image: "../../assets/images/imported/${imageFile}"`);
    if (imageAlt) lines.push(`imageAlt: ${yaml(collapse(imageAlt))}`);
  }
  lines.push(`authors: ["${AUTHOR_ID}"]`);
  if (post.categories?.length) lines.push(`categories: [${post.categories.map(yaml).join(", ")}]`);
  if (post.tags?.length) lines.push(`tags: [${post.tags.map(yaml).join(", ")}]`);
  lines.push(`slug: ${yaml(slug)}`);
  const isFeatured =
    post.isSticky || FEATURED.has(slug) || FEATURED.has(slug.split("/").pop());
  if (isFeatured) lines.push("featured: true");
  lines.push("---", "", markdown, "");

  const fileName = `${sanitizeFileName(slug.split("/").pop())}.md`;
  const target = path.join(POSTS_DIR, fileName);

  if (!dryRun) {
    if (await exists(target)) {
      skipped.push({ file: fileName, reason: "exists" });
      console.log(`  ~ skip  ${fileName} (already present)`);
      return;
    }
    await mkdir(POSTS_DIR, { recursive: true });
    await writeFile(target, lines.join("\n"), "utf8");
  }

  written.push({ file: `src/content/posts/${fileName}`, slug, title: post.title });
  console.log(`  + post  /${slug}/  (${markdown.length} chars, image: ${imageFile || "none"})`);
}

async function importPage(page) {
  const urlPath = pathFromLink(page.link);
  const top = urlPath.split("/")[0];
  if (!urlPath) return;

  if (RESERVED.has(top)) {
    console.log(`  - page  /${urlPath}/ skipped (theme owns /${top}/)`);
    return;
  }

  const { markdown } = await htmlToMarkdown(page.html);
  const description =
    collapse(page.description || "") || truncate(textFromHtml(page.html)) || page.title;

  const lines = [
    "---",
    `title: ${yaml(page.title)}`,
    `description: ${yaml(description)}`,
    "draft: false",
    "---",
    "",
    markdown,
    "",
  ];

  const fileName = `${sanitizeFileName(top)}.md`;
  if (!dryRun) {
    await mkdir(PAGES_DIR, { recursive: true });
    await writeFile(path.join(PAGES_DIR, fileName), lines.join("\n"), "utf8");
  }
  written.push({ file: `src/content/pages/${fileName}`, slug: top, title: page.title });
  console.log(`  + page  /${top}/  (${markdown.length} chars)`);
}

/* ------------------------------------------------------------- source: WXR */

async function readWxr(file) {
  console.log(`Reading ${file}...`);
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    parseTagValue: false,
    trimValues: false,
    processEntities: false,
    htmlEntities: false,
  });
  const parsed = parser.parse(await readFile(file, "utf8"));
  const channel = parsed?.rss?.channel;
  if (!channel) {
    console.error("This does not look like a WXR export (no rss/channel).");
    process.exit(1);
  }

  const items = toArray(channel.item).map((item) => {
    const meta = {};
    for (const entry of toArray(item["wp:postmeta"])) {
      const key = entry["wp:meta_key"];
      if (typeof key === "string") meta[key] = entry["wp:meta_value"];
    }
    return {
      id: String(item["wp:post_id"] ?? ""),
      title: collapse(item.title ?? ""),
      link: decodeEntities(item.link ?? ""),
      html: item["content:encoded"] ?? "",
      excerpt: item["excerpt:encoded"] ?? "",
      date: String(item["wp:post_date"] ?? "").slice(0, 10),
      modified: String(item["wp:post_modified"] ?? "").slice(0, 10),
      status: String(item["wp:status"] ?? ""),
      type: String(item["wp:post_type"] ?? ""),
      parent: String(item["wp:post_parent"] ?? "0"),
      attachmentUrl: item["wp:attachment_url"] ?? "",
      categories: toArray(item.category)
        .filter((c) => c?.["@_domain"] === "category")
        .map((c) => collapse(c["#text"] ?? c)),
      tags: toArray(item.category)
        .filter((c) => c?.["@_domain"] === "post_tag")
        .map((c) => collapse(c["#text"] ?? c)),
      meta,
      isSticky: String(item["wp:is_sticky"] ?? "0") === "1",
    };
  });

  const attachments = items.filter((i) => i.type === "attachment");
  const byParent = new Map();
  for (const attachment of attachments) {
    if (!byParent.has(attachment.parent)) byParent.set(attachment.parent, []);
    byParent.get(attachment.parent).push(attachment);
  }

  const posts = items.filter((i) => i.type === "post" && i.status === "publish");
  const pages = items.filter((i) => i.type === "page" && i.status === "publish");
  console.log(`Found ${posts.length} posts, ${pages.length} pages, ${attachments.length} attachments.`);

  for (const post of posts) {
    const featured = (byParent.get(post.id) || []).find((a) => {
      const mime = String(a.meta?.["_wp_attachment_mime_type"] || "");
      return mime.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif)$/i.test(a.attachmentUrl);
    });
    await importPost({
      title: post.title,
      link: post.link,
      html: post.html,
      date: post.date,
      modified: post.modified,
      categories: post.categories,
      tags: post.tags,
      description:
        post.meta["_yoast_wpseo_metadesc"] || post.meta["rank_math_description"] || post.excerpt,
      featuredImageUrl: featured?.attachmentUrl || null,
      featuredImageAlt: featured?.meta?.["_wp_attachment_image_alt"] || "",
      isSticky: post.isSticky,
    });
  }

  for (const page of pages) {
    await importPage({
      title: page.title,
      link: page.link,
      html: page.html,
      description: page.meta["_yoast_wpseo_metadesc"] || page.excerpt,
    });
  }
}

/* --------------------------------------------------------- source: scraping */

async function getText(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; GrowAndFix migration)" },
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

const sitemapUrls = async (name) => {
  const xml = await getText(`${SITE}/${name}.xml`);
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
};

async function scrapeOne(url, kind) {
  const html = await getText(url);
  const $ = cheerio.load(html);

  const title =
    collapse($("h1.entry-title").first().text()) ||
    collapse($('meta[property="og:title"]').attr("content")) ||
    collapse($("title").text());

  const $article = $("article").first();
  const $content = $article.find(".entry-content").first().length
    ? $article.find(".entry-content").first()
    : $("article .entry-content").last();

  if (!$content.length) {
    console.warn(`  ! no .entry-content on ${url}`);
    return null;
  }

  // Strip page furniture before converting.
  $content
    .find(
      [
        "script", "style", "noscript", "ins", "form",
        ".sharedaddy", ".jp-relatedposts", ".post-navigation", ".author-box",
        ".related-posts", ".newsletter", ".wp-block-buttons.is-layout-flex",
        '[class*="advert"]', '[id*="advert"]', '[class*="newsletter"]',
        ".crunchify-text", ".yarpp-related",
      ].join(","),
    )
    .remove();

  const published = $('meta[property="article:published_time"]').attr("content");
  const modified = $('meta[property="article:modified_time"]').attr("content");
  const isoDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : null);

  const categories = [...new Set($(".cat-links a").map((_, a) => collapse($(a).text())).get())]
    .filter(Boolean);
  const tags = [...new Set($(".tags-links a").map((_, a) => collapse($(a).text())).get())]
    .filter(Boolean);

  const pathSegment = pathFromLink(url).split("/")[0];

  return {
    kind,
    title,
    link: url,
    html: $content.html() || "",
    date: isoDate(published) || isoDate($('meta[property="article:published_time"]').attr("content")) || new Date().toISOString().slice(0, 10),
    modified: isoDate(modified),
    description: $('meta[name="description"]').attr("content") || "",
    categories: categories.length ? categories : [CATEGORY_LABELS[pathSegment]].filter(Boolean),
    tags,
    featuredImageUrl: $('meta[property="og:image"]').attr("content") || null,
    isSticky: false,
  };
}

async function readScrape() {
  console.log(`Scraping ${SITE} ...`);
  const postUrls = await sitemapUrls("post-sitemap");
  const pageUrls = await sitemapUrls("page-sitemap");

  const pagePaths = new Set(pageUrls.map((u) => pathFromLink(u)));
  const posts = postUrls.filter((u) => {
    const p = pathFromLink(u);
    return p && !pagePaths.has(p) && !RESERVED.has(p.split("/")[0]);
  });
  const pages = pageUrls.filter((u) => {
    const p = pathFromLink(u);
    return p && !RESERVED.has(p.split("/")[0]);
  });

  console.log(`Found ${posts.length} posts and ${pages.length} pages to import.`);

  for (const url of posts) {
    try {
      const post = await scrapeOne(url, "post");
      if (post) await importPost(post);
    } catch (error) {
      console.warn(`  ! failed ${url}: ${error.message}`);
    }
    await sleep(400);
  }

  for (const url of pages) {
    try {
      const page = await scrapeOne(url, "page");
      if (page) await importPage(page);
    } catch (error) {
      console.warn(`  ! failed ${url}: ${error.message}`);
    }
    await sleep(400);
  }
}

/* -------------------------------------------------------------------- main */

if (scrapeMode) {
  await readScrape();
} else {
  if (!input) {
    console.error(
      "Usage:\n  node scripts/import-wordpress.mjs <export.xml>\n  node scripts/import-wordpress.mjs --scrape",
    );
    process.exit(1);
  }
  await readWxr(input);
}

console.log(`\n${dryRun ? "[dry run] " : ""}Wrote ${written.length} files.`);
if (skipped.length) console.log(`Skipped ${skipped.length} existing files.`);
console.log("Next: npm run build");
