/**
 * Cloudflare Worker sitting in front of the static Astro build.
 *
 * Workers static assets do not read a `_redirects` file (that feature is
 * Pages-only), so the WordPress -> Astro 301 map lives here instead.
 *
 * Only the paths listed in `assets.run_worker_first` in `wrangler.jsonc`
 * reach this script. Every other request is served straight from the asset
 * manifest in `dist/`, so normal page views do not invoke the Worker.
 */

/** WordPress category slugs that were renamed during the migration. */
const CATEGORY_SLUGS = {
  "home-diy": "home-and-diy",
  "garden-yard": "garden-and-yard",
  "tools-gear": "tools-and-gear",
};

/** Legacy WordPress endpoints that should never resolve to anything. */
const GONE_PREFIXES = ["/wp-json/", "/wp-content/", "/wp-includes/"];
const GONE_EXACT = new Set(["/xmlrpc.php"]);

/** Yoast sitemap files from the old WordPress site. */
const YOAST_SITEMAPS = new Set([
  "/post-sitemap.xml",
  "/page-sitemap.xml",
  "/category-sitemap.xml",
  "/author-sitemap.xml",
]);

const redirect = (location, status = 301) =>
  new Response(null, { status, headers: { Location: location } });

/**
 * Rewrite a single taxonomy archive path.
 *
 * `/category/home-diy/page/2/` -> `/categories/home-and-diy/page/2/`
 * `/tag/smart-home/`           -> `/tags/smart-home/`
 */
function rewriteArchive(pathname, from, to, mapSegment = (s) => s) {
  const rest = pathname.slice(from.length);
  if (!rest) return `${to}/`;
  const [head, ...tail] = rest.split("/");
  const suffix = tail.length ? `/${tail.join("/")}` : "";
  return `${to}/${mapSegment(head)}${suffix}`;
}

/** Returns a redirect Response, a 404, or null to fall through to assets. */
export function handle(pathname) {
  if (GONE_EXACT.has(pathname) || GONE_PREFIXES.some((p) => pathname.startsWith(p))) {
    return new Response("Not found", { status: 404 });
  }

  if (pathname === "/category") return redirect("/categories/");
  if (pathname.startsWith("/category/")) {
    return redirect(
      rewriteArchive(pathname, "/category/", "/categories", (slug) => CATEGORY_SLUGS[slug] ?? slug),
    );
  }

  if (pathname === "/tag") return redirect("/tags/");
  if (pathname.startsWith("/tag/")) {
    return redirect(rewriteArchive(pathname, "/tag/", "/tags"));
  }

  if (pathname === "/author") return redirect("/authors/");
  if (pathname.startsWith("/author/")) {
    return redirect(rewriteArchive(pathname, "/author/", "/authors"));
  }

  // The "all guides" hub became the blog listing.
  if (pathname === "/guides" || pathname === "/guides/") return redirect("/blog/");

  // Feeds and sitemaps.
  if (["/feed", "/feed/", "/comments/feed", "/comments/feed/"].includes(pathname)) {
    return redirect("/rss.xml");
  }
  if (
    pathname === "/sitemap.xml" ||
    pathname === "/sitemap_index.xml" ||
    YOAST_SITEMAPS.has(pathname)
  ) {
    return redirect("/sitemap-index.xml");
  }

  // Old WordPress admin surface.
  if (pathname === "/wp-login.php" || pathname.startsWith("/wp-admin")) {
    return redirect("/");
  }

  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const response = handle(url.pathname);
    if (response) return response;

    // Anything this script does not redirect is plain static content.
    return env.ASSETS.fetch(request);
  },
};
