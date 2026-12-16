import { appendFileSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const postsDir = path.join(process.cwd(), "src", "content", "posts");

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(md|mdx)$/i.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

function parseFrontmatter(raw, fallbackTitle) {
  const lines = raw.split(/\r?\n/);
  if (lines[0]?.trim() !== "---") return null;
  const end = lines.indexOf("---", 1);
  if (end === -1) return null;
  const block = lines.slice(1, end).join("\n");
  const dateMatch = block.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})/m);
  const draftMatch = block.match(/^draft:\s*(true|false)\s*$/mi);
  const titleMatch = block.match(/^title:\s*["']?(.*?)["']?\s*$/m);
  const slugMatch = block.match(/^slug:\s*["']?([^"'\n]+)["']?\s*$/m);
  return {
    date: dateMatch?.[1] ?? null,
    draft: draftMatch ? draftMatch[1].toLowerCase() === "true" : false,
    title: titleMatch?.[1] ?? fallbackTitle,
    slug: slugMatch?.[1]?.trim() ?? null,
  };
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

const argIndex = process.argv.indexOf("--date");
const inputDate = (argIndex !== -1 ? process.argv[argIndex + 1] : process.env.TARGET_DATE)?.trim();
const targetDate = inputDate ? inputDate : new Date().toISOString().slice(0, 10);

if (!validDate(targetDate)) {
  console.error(`Invalid target date "${targetDate}". Use YYYY-MM-DD.`);
  process.exit(1);
}

const due = [];
for (const file of walk(postsDir)) {
  const raw = readFileSync(file, "utf8");
  const data = parseFrontmatter(raw, path.basename(file));
  if (!data || !data.date) {
    console.warn(`Skipping ${path.relative(process.cwd(), file)}: no date in frontmatter.`);
    continue;
  }
  if (!data.draft && data.date === targetDate) {
    due.push({ ...data, file: path.relative(process.cwd(), file) });
  }
}

console.log(`Target date (UTC): ${targetDate}`);
if (due.length === 0) {
  console.log("No scheduled posts are due today.");
} else {
  console.log(`Scheduled posts due: ${due.length}`);
  for (const post of due) {
    console.log(`- ${post.date} | ${post.slug ?? post.file} | ${post.title}`);
  }
}

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `has_due=${due.length > 0}\ntarget_date=${targetDate}\ndue_count=${due.length}\n`,
  );
}
