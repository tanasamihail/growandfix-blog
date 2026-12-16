# GrowAndFix migration guide (WordPress → Astro on Cloudflare Workers)

This repo is the GrowAndFix site, rebuilt on the
[Bitdoze Astro theme](https://github.com/bitdoze/bitdoze-astro-theme) (Astro 7 +
Tailwind 4). It is a static site: no database, no PHP, no monthly bill.

```
growandfix.com  ->  GitHub (this repo)  ->  Cloudflare Workers  ->  dist/
```

Every `git push` to `main` triggers a build and deploy. Every other branch
becomes a preview deployment with its own URL.

---

## 1. What is already configured

| File | What it controls | Current value |
| --- | --- | --- |
| `src/config/site.ts` | site identity, hero copy, homepage sections, page headings | GrowAndFix |
| `src/config/menu.json` | header + footer navigation | Home, Guides, Topics ▾, About, Contact |
| `src/config/social.json` | public social profiles | website only |
| `src/config/config.json` | contact email + form endpoint | `contact@growandfix.com`, FormSubmit endpoint |
| `src/styles/global.css` | brand palette | GrowAndFix green `#2f7d32` |
| `src/content/posts/` | guides and reviews | 12 imported posts |
| `src/content/pages/` | legal pages | 4 imported pages |
| `src/content/authors/misho.md` | author profile | Misho (Mihail) |
| `worker/index.js` | WordPress → Astro 301 map | see section 4 |
| `wrangler.jsonc` | Workers static-asset configuration | see section 5 |
| `astro.config.mjs` | `site` fallback | `https://growandfix.com` |

Brand assets: `src/assets/favicons/growandfix-logo.png` (light) and
`growandfix-logo-dark.png` (dark-mode variant), plus `public/favicon.svg`,
`public/favicon.ico`, `public/images/og-image.png`, and
`public/images/authors/misho.jpg`.

---

## 2. Content

The 12 published posts and 4 legal pages were imported from the live
WordPress site with the bundled importer:

```bash
node scripts/import-wordpress.mjs --scrape
```

If you later get the official WordPress export (Tools → Export → All content),
you can re-import from that instead, which is slightly cleaner because it uses
WordPress's own HTML rather than the rendered pages:

```bash
node scripts/import-wordpress.mjs path/to/growandfix.WordPress.xml --dry-run
node scripts/import-wordpress.mjs path/to/growandfix.WordPress.xml
```

Both modes write:

- One Markdown file per post in `src/content/posts/`.
- `slug:` set to the **original WordPress path** (for example
  `garden-yard/anthbot-m9-review`), so `/garden-yard/anthbot-m9-review/` keeps
  working with no redirect at all.
- Images downloaded into `src/assets/images/imported/`, referenced with local,
  build-optimised paths.
- The Yoast meta description as `description`, falling back to the excerpt,
  then to the first paragraph.
- GFM tables, captions and video iframes preserved.
- Absolute `https://growandfix.com/...` links rewritten to root-relative, so
  they work on `*.pages.dev` before the DNS cutover.
- Affiliate links (including the Amazon `tag=growandfix20-20` parameter) left
  untouched.

Pages whose route the theme owns (`contact`, `about`, `guides`, …) are skipped
on purpose.

The importer skips any post whose file already exists. Delete the file first if
you want it regenerated.

After importing, always run:

```bash
npm run verify
```

### Still to personalise

- `src/config/social.json` — only the website is set. Add YouTube, Instagram,
  Facebook or X if you want them in the header and footer.
- `src/config/config.json` - the contact form posts to FormSubmit, which
  forwards messages to `contact@growandfix.com`. Confirm the first submission
  from the email FormSubmit sends before relying on delivery. Swap
  `contact_form_action` for another POST endpoint if you prefer.

---

## 3. Local development

```bash
npm install        # once
npm run dev        # http://localhost:4321
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
npm run verify     # astro check + eslint + tests + build
```

Node must be **22.12.0 or newer** (`.node-version` pins 24.23.0).

---

## 4. URL preservation

Post URLs are preserved exactly through the `slug` frontmatter. The following
routes changed shape and are handled by `worker/index.js` (301, permanent):

Workers static assets do not read `_redirects` (that is a Pages-only feature),
so the redirect map is a small Worker script instead. `wrangler.jsonc` sets
`assets.run_worker_first` to `true`, so every request reaches the script: it
answers the canonical host and scheme redirects first, then the legacy map,
then falls through to `dist/`.

| Old WordPress URL | New URL |
| --- | --- |
| `/category/smart-home/` | `/categories/smart-home/` |
| `/category/home-diy/` | `/categories/home-and-diy/` |
| `/category/garden-yard/` | `/categories/garden-and-yard/` |
| `/category/tools-gear/` | `/categories/tools-and-gear/` |
| `/category/news/` | `/categories/news/` |
| `/tag/<slug>/` | `/tags/<slug>/` |
| `/author/<slug>/` | `/authors/<slug>/` |
| `/guides/` | `/blog/` |
| `/feed/` | `/rss.xml` |
| `/sitemap.xml`, `/post-sitemap.xml`, `/page-sitemap.xml`, `/category-sitemap.xml`, `/author-sitemap.xml` | `/sitemap-index.xml` |
| `/wp-admin/*`, `/wp-login.php` | `/` |
| `/wp-json/*`, `/xmlrpc.php` | `404` |

Pagination and category sub-paths are carried across, so
`/category/home-diy/page/2/` lands on `/categories/home-and-diy/page/2/`.

### One hostname, one scheme

`worker/index.js` also enforces the canonical URL, because the zone settings
that normally do it (Always Use HTTPS and a www redirect rule) are dashboard
only:

| Request | Response |
| --- | --- |
| `http://growandfix.com/x` | `301` to `https://growandfix.com/x` |
| `https://www.growandfix.com/x` | `301` to `https://growandfix.com/x` |
| `http://www.growandfix.com/x` | `301` to `https://growandfix.com/x` |

Path and query string are preserved. `wrangler.jsonc` routes both
`growandfix.com/*` and `www.growandfix.com/*` to the Worker; list both,
because a deploy replaces the whole route list. Local preview hosts
(`localhost`, `127.0.0.1`) are exempt so `wrangler dev` keeps working.

`tests/redirects.test.ts` locks the map down; `npm test` fails if a rule
regresses.

After going live, spot-check with:

```bash
curl -I https://growandfix.com/category/garden-yard/
curl -I https://growandfix.com/garden-yard/anthbot-m9-review/
curl -I http://growandfix.com/
curl -I https://www.growandfix.com/blog/
```

You want `301` for the first and `200` for the second.

---

## 5. Deploy to Cloudflare Workers

The site deploys as a **Worker with static assets**. Cloudflare Pages is legacy
for new projects, so this uses Workers Builds instead.

1. ~~Create the GitHub repo~~ — **done**:
   https://github.com/tanasamihail/growandfix-blog
2. ~~Push this repo~~ — **done**, `main` is up to date (see section 6).
3. Cloudflare dashboard → **Workers & Pages** → **Create application** →
   **Import a Git repository** → pick `tanasamihail/growandfix-blog`.
4. Settings:

   | Setting | Value |
   | --- | --- |
   | Worker name | `growandfix-blog` (must match `name` in `wrangler.jsonc`) |
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Node version | automatic from `.node-version` (24) |

5. **Environment variables** (Production *and* Preview):

   ```
   SITE_URL = https://growandfix.com
   NODE_VERSION = 24
   ```

   `SITE_URL` is what makes canonical URLs, Open Graph tags, the RSS feed and
   the sitemap point at your domain instead of `*.workers.dev`.

6. **Save and Deploy.** You get `https://growandfix-blog.<account>.workers.dev`.

### How the Worker is configured

`wrangler.jsonc` is the source of truth. It tells Wrangler to upload `dist/`
as static assets and to route a fixed list of legacy paths through
`worker/index.js`:

| Key | Purpose |
| --- | --- |
| `name` | Worker name; must match the Cloudflare project |
| `main` | `./worker/index.js` — the redirect script |
| `assets.directory` | `./dist` — what `npm run build` produces |
| `assets.binding` | `ASSETS`, used by the script to fall through to static files |
| `assets.not_found_handling` | `404-page` serves the themed `404.html` |
| `assets.html_handling` | `auto-trailing-slash` keeps `/post/` URLs as-is |
| `assets.run_worker_first` | `true` — the script owns canonical host/scheme redirects and the legacy map |
| `observability.enabled` | Live logs in the dashboard |

Because `wrangler.jsonc` is committed, Wrangler skips its auto-configuration
step. Without it, `wrangler deploy` runs `astro add cloudflare`, which switches
the project to SSR and fails — that was the first failed deployment.

Do not add `@astrojs/cloudflare` to this project. The site is fully static; the
adapter would change the output format and break the static asset setup.

Local equivalents:

```bash
npm run deploy          # build + wrangler deploy
npm run preview:worker  # build + wrangler dev (real Workers runtime)
```

`npm run preview` serves `dist/` with Astro's static server and does **not**
exercise the Worker, so use `preview:worker` when testing redirects.

---

## 6. The GitHub repository

The site lives at **https://github.com/tanasamihail/growandfix-blog** and the
first commit is already pushed. Remotes are:

```bash
git remote -v
# origin    https://github.com/tanasamihail/growandfix-blog.git
# upstream  https://github.com/bitdoze/bitdoze-astro-theme.git
```

Authentication uses Git Credential Manager, which was configured on this
machine and stores the token in Windows Credential Manager. Normal
`git push` / `git pull` therefore need no passwords or codes. If the
credential ever expires:

```bash
git-credential-manager github login
```

That opens the browser and stores a fresh token — no code to type.

Everyday workflow:

```bash
git add -A
git commit -m "Add a post"
git push
```

Keeping `upstream` means you can pull theme improvements later:

```bash
git fetch upstream
git merge upstream/main
```

Read `CHANGELOG.md` before merging — config keys sometimes move between theme
versions.

---

## 7. Custom domain and DNS cutover

The domain currently resolves to the old host (`web-host.ro`). Do the cutover
only after the `workers.dev` build passes the checklist in section 8.

1. Cloudflare dashboard → **Add a site** → `growandfix.com` → Free plan.
2. Cloudflare shows two nameservers. At your domain registrar (or in the
   web-host.ro panel), replace `ns1.web-host.ro` / `ns2.web-host.ro` with the
   Cloudflare pair. Propagation is usually under an hour.
3. Both hostnames are already declared as zone routes in `wrangler.jsonc`
   (`growandfix.com/*` and `www.growandfix.com/*`), so the Git deploy wires
   them to the Worker. If you add a hostname in the dashboard instead, add the
   matching pattern to `routes` in the same commit, because a deploy replaces
   the route list.
4. The canonical host is `growandfix.com`. No redirect rule is needed: the
   Worker sends `www` and plain `http` there (section 4).

Keep the old WordPress hosting active for at least 2–4 weeks after cutover.
Once the new site is verified, take a final export and then cancel the plan.

---

## 8. Launch checklist

- [ ] `npm run verify` passes locally
- [ ] Cloudflare build is green
- [ ] Homepage, one post, one category page render on `*.workers.dev`
- [ ] Search returns results (`/search/`)
- [ ] `/rss.xml` and `/sitemap-index.xml` load
- [ ] A bogus URL shows the themed 404
- [ ] Redirects return 301 (section 4)
- [ ] `http://growandfix.com/` 301s to `https://`, and `www` 301s to the apex
- [ ] Canonical tag contains `growandfix.com`, not `workers.dev`
- [ ] After DNS cutover: submit `https://growandfix.com/sitemap-index.xml` in
      Google Search Console
- [ ] Keep `public/googlealf488d745c3e15b4.html` in the repo: it is the Search
      Console ownership proof for the `https://growandfix.com/` property, and
      removing it drops verification
- [ ] Request re-indexing for the top 5 posts
- [ ] Keep monitoring the old WordPress host for traffic until it dies down

---

## 9. Writing a new post

Add a Markdown file in `src/content/posts/`:

```yaml
---
title: "Visible article title"
description: "One or two sentences, used for meta description and cards."
date: 2026-12-16
image: "../../assets/images/imported/some-image.jpg"
imageAlt: "Describe the image"
authors: ["misho"]
categories: ["Smart Home"]
tags: ["Home Assistant"]
featured: true
---

Body in Markdown.
```

`featured: true` puts a post in the homepage "Editor's picks" grid (max three).
Omit fields you do not need rather than leaving them empty. Then:

```bash
npm run verify
git add .
git commit -m "Add <post title>"
git push
```

## 10. Scheduled publishing

GrowAndFix publishes at a cadence of one post every two days, with a cap of
five to six posts a week. Weekly news digests count toward the cap.

Future-dated posts stay off the live site. `getPublishedPosts()` in
`src/utils/publication.ts` only returns posts whose `date` is on or before the
build time, so a post dated next week is skipped by `/blog/`, the sitemap and
the RSS feed until a build runs on or after that date.

To schedule a post:

1. Write the MDX file in `src/content/posts/` as usual.
2. Set `date:` to the UTC date it should go live (for example `2026-12-17`).
3. Leave `draft` out or set it to `false`.
4. Commit and push. The post stays hidden until its date.

The `Publish scheduled posts` workflow (`.github/workflows/publish-scheduled.yml`)
runs every day at 06:07 UTC. It runs `scripts/publish-due-posts.mjs`, which
scans the post frontmatter for non-draft posts dated that UTC day. When one or
more posts are due, the workflow pushes an empty commit to `main` with the
message `Publish scheduled posts for YYYY-MM-DD`. The push starts a Cloudflare
Workers Build, and the build includes every post whose date has arrived.

To publish or catch up manually, open **Actions -> Publish scheduled posts ->
Run workflow** and enter the UTC date in `YYYY-MM-DD` format. Re-running for a
date with no due posts does nothing.

If a scheduled run is missed, run the workflow manually for the missed date, or
let the next run push. Cloudflare builds use the current time, so any post whose
date has passed goes live on the next successful build.
