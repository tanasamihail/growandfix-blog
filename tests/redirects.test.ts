import { describe, expect, it } from "vitest";
import { canonicalRedirect, handle } from "../worker/index.js";

function location(pathname: string): string | null {
  const response = handle(pathname);
  if (!response) return null;
  return response.headers.get("Location");
}

function status(pathname: string): number | null {
  const response = handle(pathname);
  return response ? response.status : null;
}

function canonical(href: string): { status: number; location: string } | null {
  const response = canonicalRedirect(new URL(href));
  if (!response) return null;
  return { status: response.status, location: response.headers.get("Location") ?? "" };
}

describe("WordPress -> Astro redirects", () => {
  it("renames the category archives that Astro slugs differently", () => {
    expect(location("/category/home-diy")).toBe("/categories/home-and-diy");
    expect(location("/category/home-diy/")).toBe("/categories/home-and-diy/");
    expect(location("/category/garden-yard/")).toBe("/categories/garden-and-yard/");
    expect(location("/category/tools-gear/")).toBe("/categories/tools-and-gear/");
  });

  it("keeps category slugs that did not change and carries pagination along", () => {
    expect(location("/category/smart-home/")).toBe("/categories/smart-home/");
    expect(location("/category/news/")).toBe("/categories/news/");
    expect(location("/category/home-diy/page/2/")).toBe("/categories/home-and-diy/page/2/");
    expect(location("/category")).toBe("/categories/");
  });

  it("moves tag and author archives to their new prefixes", () => {
    expect(location("/tag/home-assistant/")).toBe("/tags/home-assistant/");
    expect(location("/author/misho/")).toBe("/authors/misho/");
    expect(location("/tag")).toBe("/tags/");
    expect(location("/author")).toBe("/authors/");
  });

  it("points the old guides hub and feeds at their replacements", () => {
    expect(location("/guides/")).toBe("/blog/");
    expect(location("/guides")).toBe("/blog/");
    expect(location("/feed/")).toBe("/rss.xml");
    expect(location("/comments/feed/")).toBe("/rss.xml");
  });

  it("sends every old sitemap to the Astro sitemap index", () => {
    for (const path of [
      "/sitemap.xml",
      "/sitemap_index.xml",
      "/post-sitemap.xml",
      "/page-sitemap.xml",
      "/category-sitemap.xml",
      "/author-sitemap.xml",
    ]) {
      expect(location(path)).toBe("/sitemap-index.xml");
    }
  });

  it("retires the WordPress admin surface", () => {
    expect(location("/wp-admin/")).toBe("/");
    expect(location("/wp-admin/edit.php")).toBe("/");
    expect(location("/wp-login.php")).toBe("/");
    expect(status("/wp-json/wp/v2/posts")).toBe(404);
    expect(status("/xmlrpc.php")).toBe(404);
  });

  it("is a permanent redirect, so link equity carries over", () => {
    expect(status("/category/garden-yard/")).toBe(301);
  });

  it("leaves live routes alone so they are served as static assets", () => {
    for (const path of [
      "/",
      "/blog/",
      "/categories/garden-and-yard/",
      "/garden-yard/anthbot-m9-review/",
      "/authors/misho/",
      "/tags/",
      "/rss.xml",
      "/sitemap-index.xml",
      "/search/",
    ]) {
      expect(location(path)).toBeNull();
    }
  });

  it("does not confuse the new /authors/ route with the old /author/ prefix", () => {
    expect(location("/authors/misho/")).toBeNull();
    expect(location("/author/misho/")).toBe("/authors/misho/");
  });
});

describe("canonical host and scheme", () => {
  it("sends www to the apex and keeps the path", () => {
    expect(canonical("https://www.growandfix.com/")).toEqual({
      status: 301,
      location: "https://growandfix.com/",
    });
    expect(canonical("https://www.growandfix.com/blog/")?.location).toBe(
      "https://growandfix.com/blog/",
    );
    expect(canonical("https://www.growandfix.com/smart-home/tapo-cameras-home-assistant-onvif/")?.location).toBe(
      "https://growandfix.com/smart-home/tapo-cameras-home-assistant-onvif/",
    );
  });

  it("keeps the query string on the www redirect", () => {
    expect(canonical("https://www.growandfix.com/blog/?page=2&ref=x")?.location).toBe(
      "https://growandfix.com/blog/?page=2&ref=x",
    );
  });

  it("upgrades plain http to https", () => {
    expect(canonical("http://growandfix.com/")).toEqual({
      status: 301,
      location: "https://growandfix.com/",
    });
    expect(canonical("http://growandfix.com/sitemap-index.xml")?.location).toBe(
      "https://growandfix.com/sitemap-index.xml",
    );
  });

  it("fixes both problems at once for http://www", () => {
    expect(canonical("http://www.growandfix.com/blog/")?.location).toBe("https://growandfix.com/blog/");
  });

  it("leaves the canonical https apex alone", () => {
    expect(canonical("https://growandfix.com/")).toBeNull();
    expect(canonical("https://growandfix.com/blog/?page=2")).toBeNull();
  });

  it("does not redirect local previews or the workers.dev hostname", () => {
    expect(canonical("http://localhost:8787/")).toBeNull();
    expect(canonical("http://127.0.0.1:4321/blog/")).toBeNull();
    expect(canonical("https://growandfix-blog.account.workers.dev/")).toBeNull();
  });
});

describe("Search Console ownership", () => {
  it("serves the verification file with a plain 200 at the exact path", async () => {
    const response = handle("/googlealf488d745c3e15b4.html");
    expect(response?.status).toBe(200);
    expect(response?.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(await response?.text()).toBe("google-site-verification: googlealf488d745c3e15b4.html");
  });

  it("leaves every other path alone", () => {
    expect(location("/googlealf488d745c3e15b5.html")).toBeNull();
  });
});
