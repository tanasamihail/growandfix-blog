import { describe, expect, it } from "vitest";
import { buildPostLastmodMap, parsePostFrontmatter } from "../src/utils/lastmod";

describe("parsePostFrontmatter", () => {
  it("extracts unquoted dates and a quoted slug", () => {
    const content = [
      "---",
      'title: "Example"',
      "date: 2026-01-15",
      "updatedDate: 2026-02-01",
      'slug: "optional/custom-path"',
      "---",
      "",
      "Body mentions date: 1999-01-01 and slug: nope",
    ].join("\n");
    expect(parsePostFrontmatter(content)).toEqual({
      date: "2026-01-15",
      updatedDate: "2026-02-01",
      slug: "optional/custom-path",
    });
  });

  it("returns no fields without frontmatter", () => {
    expect(parsePostFrontmatter("# Heading\n\nNo frontmatter")).toEqual({});
  });

  it("strips single quotes and keeps the first occurrence", () => {
    const content = "---\ndate: '2026-01-15'\ndate: 2027-01-01\n---\n";
    expect(parsePostFrontmatter(content)).toEqual({ date: "2026-01-15" });
  });
});

describe("buildPostLastmodMap", () => {
  it("falls back to date and prefers updatedDate", () => {
    const map = buildPostLastmodMap([
      { id: "first.md", date: "2026-01-15" },
      { id: "second.mdx", date: "2026-01-15", updatedDate: "2026-03-01" },
    ]);
    expect(map.get("/first/")).toBe("2026-01-15T00:00:00.000Z");
    expect(map.get("/second/")).toBe("2026-03-01T00:00:00.000Z");
  });

  it("honors slug overrides, nested paths, and slugification", () => {
    const map = buildPostLastmodMap([
      { id: "part-1.md", slug: "Guides/My Post", date: "2026-01-15" },
      { id: "Series/Part Two.mdx", date: "2026-01-16" },
    ]);
    expect(map.get("/guides/my-post/")).toBe("2026-01-15T00:00:00.000Z");
    expect(map.get("/series/part-two/")).toBe("2026-01-16T00:00:00.000Z");
  });

  it("prefixes the deploy base", () => {
    const map = buildPostLastmodMap([{ id: "a.md", date: "2026-01-15" }], "/theme/");
    expect([...map.keys()]).toEqual(["/theme/a/"]);
  });

  it("skips posts without a parseable date", () => {
    const map = buildPostLastmodMap([
      { id: "undated.md" },
      { id: "bad.md", date: "not-a-date" },
      { id: "bad-update.md", date: "2026-01-15", updatedDate: "garbage" },
    ]);
    expect(map.has("/undated/")).toBe(false);
    expect(map.has("/bad/")).toBe(false);
    expect(map.has("/bad-update/")).toBe(false);
  });

  it("accepts Date objects from coerced frontmatter", () => {
    const map = buildPostLastmodMap([{ id: "a.md", updatedDate: new Date("2026-05-05") }]);
    expect(map.get("/a/")).toBe("2026-05-05T00:00:00.000Z");
  });
});
