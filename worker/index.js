/**
 * Cloudflare Worker sitting in front of the static Astro build.
 *
 * Workers static assets do not read a `_redirects` file (that feature is
 * Pages-only), so the WordPress -> Astro 301 map lives here instead.
 *
 * `assets.run_worker_first` is a plain boolean in `wrangler.jsonc`, so every
 * request reaches this script. It answers the canonical host and scheme
 * redirects and the legacy map, then hands everything else to the asset
 * manifest in `dist/`.
 */

/** The one hostname search engines should index. */
const CANONICAL_HOST = "growandfix.com";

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

/**
 * Search Console ownership proofs, served straight from the script.
 *
 * `html_handling: "auto-trailing-slash"` answers `/name.html` with a 307 to
 * `/name`, and Google wants a plain 200 at the exact path, so the body is
 * repeated here. The same file also sits in `public/` for reference.
 */
const VERIFICATION_FILES = {
  "/googlealf488d745c3e15b4.html": "google-site-verification: googlealf488d745c3e15b4.html",
};

const redirect = (location, status = 301) =>
  new Response(null, { status, headers: { Location: location } });

/** Hosts used by `wrangler dev` and `npm run preview:worker`. */
function isLocalHost(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".localhost")
  );
}

/**
 * One hostname, one scheme.
 *
 * `http://growandfix.com/x` and `https://www.growandfix.com/x` both become
 * `https://growandfix.com/x`, path and query untouched. The zone's
 * "Always Use HTTPS" setting is not available through the deploy pipeline, so
 * the Worker enforces the scheme itself.
 */
export function canonicalRedirect(url) {
  if (isLocalHost(url.hostname)) return null;

  const isWww = url.hostname === `www.${CANONICAL_HOST}`;
  const isApexOverHttp = url.hostname === CANONICAL_HOST && url.protocol !== "https:";
  if (!isWww && !isApexOverHttp) return null;

  const target = new URL(url);
  target.protocol = "https:";
  target.hostname = CANONICAL_HOST;
  return redirect(target.toString());
}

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
  const verification = VERIFICATION_FILES[pathname];
  if (verification) {
    return new Response(verification, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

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

    const canonical = canonicalRedirect(url);
    if (canonical) return canonical;

    const response = handle(url.pathname);
    if (response) return response;

    // Anything this script does not redirect is plain static content.
    return env.ASSETS.fetch(request);
  },
};
