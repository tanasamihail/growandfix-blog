# Repository Instructions

These instructions apply to the entire repository.

## Required theme guide

Before changing content, components, routes, configuration, SEO, styling, or
build behavior, read and follow:

`/.agents/bitdoze-astro-theme/SKILL.md`

That skill is the source of truth for the theme's content schemas, publication
policy, route and canonical behavior, MDX components, configuration ownership,
accessibility requirements, and verification workflow.

## Working rules

- Inspect `git status --short` before editing and preserve unrelated changes.
- Use `apply_patch` for source edits.
- Keep `src/layouts/Layout.astro` as the only owner of the `<main>` landmark.
- Load public posts through `getPublishedPosts()` from `src/utils/content.ts`.
- Use `getPostUrl()` and `slugify()` for generated links.
- Keep local `slug` values independent from canonical URLs.
- Pass page metadata through `Layout.astro` and `SEO.astro`.
- Preserve keyboard access, visible focus, ARIA state, dark-mode contrast, and
  reduced-motion behavior.
- Do not enable the contact form until a real endpoint is configured.
- Do not publish draft or future-dated content.
- Affiliate links go directly to Amazon with the `growandfix20-20` tag; never
  use redirect pages or link shorteners.

## Editorial guidelines

&#32;GrowAndFix's home, garden, DIY
and smart home coverage. The public version lives at `/editorial-policy/`
(`src/content/pages/editorial-policy.md`); keep articles consistent with it.

### Writing passes

Use the repo skills in `.agents/skills/`:

- `humanizer` (`.agents/skills/humanizer/SKILL.md`): required on every
  paragraph you write or rewrite.
- `unslop-seo` (`.agents/skills/unslop-seo/SKILL.md`): run its check script
  before and after editing a post; 0 hits is required.

### Focus and voice

- **Focus**: informative, practical content about smart home gear, garden
  tools, home products and DIY projects tested in a real house and garden.
- **Tone**: an expert guide helping readers make informed decisions; practical,
  direct and trustworthy.
- **Structure**: clear headings, bullet points, step-by-step instructions and
  tables where they help.
- **Product reviews**: include pros and cons, specifications, comparison tables
  and a clear verdict on who should buy it.
- **SEO**: include relevant keywords naturally in titles and content.
- **Facts and proof**: every price, specification, rating, measurement and
  command output comes from a real test or buy, a named official source, or the
  manufacturer's product page, checked on the day of the edit and dated in the
  text. No invented benchmarks, anecdotes or first-person experience.
  Separate tested facts from opinion and label unverified claims as unverified.
- **Internal links**: only to slugs that exist (`ls src/content/posts | grep <slug>`),
  with anchors that say what the reader will find. Add links to existing posts, also add links in existing posts to the new post.

### Frontmatter

The schema is `postsCollection` in `src/content.config.ts`.

| Field | Rule |
|---|---|
| `title`, `description`, `date`, `image`, `authors[]` | Required. |
| `categories` | Exactly one value from Categories & Tags Taxonomy. |
| `tags` | 1 to 3, lowercase kebab-case. Keep them normalized by hand; the schema stores them as written. |
| `meta_title` | Optional. Overrides `title` in the `<title>` tag and social meta. Never cut it mid-word. |
| `updatedDate` | Date of the last real refresh, and the only date a refresh edits (see Dates & Refresh Policy). |
| `imageAlt` | Optional alt text for the cover. Defaults to `title`. |
| `imageFit` | Optional `cover` or `contain` (default `contain`). |
| `slug` | Optional local route, nested paths allowed. Keep it independent from `canonical`. |
| `canonical` | Optional; only for content duplicated from an external original. |
| `series` | Optional `{ name, position }`. Positions are positive and unique within a series. |
| `featured` | Optional boolean. Includes the post in the homepage featured grid. |
| `video` | Optional video URL. |
| `draft` | Optional. `true` keeps the post out of the build. |

### Definition of done

A new post, and every refresh of an existing one, is complete only when all of
this holds:

- Product facts and specs come from the manufacturer's official product page or
  another named source, with the check date in the text.
- A real photo, screenshot or capture for every product or step the reader must
  recognize; manufacturer or retailer photos are labeled as such.
- A short comparison table near the top for reviews, roundups and head-to-head
  guides.
- An FAQ as the last H2 (see FAQ).
- No review stops at specs: hands-on use, setup, failure modes, price and care
  or maintenance notes. 1,500 to 2,500 words for a how-to or review.
- A clear verdict and recommendation, including who the product is not for.

### Style hard constraints

Posts only.

- No em dash (—), en dash (–) or curly quote in prose, headings, frontmatter
  text or widget props. Use a period, comma, colon or parentheses instead, and
  straight quotes. Code blocks and inline code keep their dashes. An empty table
  cell is `n/a`, not a dash.
- Final scan, which must print 0 for the file: `grep -c '—\|–\|“\|”\|‘\|’' <file>`
- Run the `humanizer` pass on every paragraph you write or rewrite
  (`.agents/skills/humanizer/SKILL.md`): plain facts over inflated
  significance, no hype words or AI vocabulary, active voice, sentence-case
  headings, no emojis in headings.
- Answer-engine structure (`.agents/skills/unslop-seo/SKILL.md`, run its check
  script before and after): the direct answer in the first 40 words, at least
  one H2 phrased as the reader's question followed by a one or two sentence
  answer before any code or table, comparisons as tables whose rows stand
  alone, no sentence over 30 words.
- `title` and `meta_title` in sentence case, matching each other.
- "Best" articles start with a verdict, then explain what we like and what
  could be better, give the key specifications, and end with a clear
  recommendation.

### FAQ

Every post ends with an FAQ.

- It is the last H2: `## FAQ`.
- 6 to 8 questions, none repeating a heading word for word. Each answer is 2 to
  4 sentences carrying a number, command or fact from the article.
- The opening tag and `</Accordion>` each sit on their own line. A closing tag
  at the end of the answer line fails the build with
  `mdx-jsx:unexpected-character`, and the build stops at the first such file.

```mdx
<Accordion label="Does the mower need a boundary wire?" group="faq">
No. The M9 uses RTK and QUADVISION, so there is no wire to bury.
</Accordion>
```

### Google search quality

- Put a year in a title only when the post was tested or checked in that year.
  Remove the year when it is not.
- Change the updated date only after checking the content and making real
  changes. Never bump dates by script.
- Near the top of hands-on guides and reviews, state what was tested: product
  or tool, model, version, and the date checked.
- Mark older guides clearly when they were written for older versions or
  models. Say which version or model they cover.
- For multi-part searches, answer each part. Use a short comparison table near
  the top when the post compares products.
- When a search has two common needs, cover both and label them. Example: best
  overall, and best budget.
- Separate tested facts from opinion. Label unverified claims as unverified.
- Keep photos and examples dated or versioned when the product or interface
  changes often.

### Visuals and images

- Real captures and photos only: the product in our home or garden, a public
  product page, or a manufacturer or retailer photo labeled as such. Never
  invent a screenshot or test result.
- Store imported content images under `src/assets/images/` and reference them
  relative to the post file; URL-addressable unprocessed files go in `public/`.
- Write a meaningful `imageAlt` (defaults to `title`). Label manufacturer or
  retailer photos in the caption or text unless they are our own.
- Keep covers and diagrams flat and legible in both light and dark modes, use
  the GrowAndFix green accent (`accent-*`), and avoid generic AI-blog styling
  (purple gradients, glassmorphism, glow).
- Category and guide images are illustrative; say so when an image is not the
  tested product.

### Available Widgets

Widgets are injected into every MDX render by
`src/layouts/components/MarkdownComponents.astro`, so a missing import does not
fail the build. Use them sparingly: too many widgets make an article
unreadable. Prop contracts live in `MarkdownComponents.astro`.

- **Accordion**: `<Accordion label="Question" group="faq">` with the answer
  between the tags. Items sharing a `group` open one at a time.
  `expanded={true}` opens an item by default.
- **Button**: `<Button text="Check it out" link="/url" variant="solid" color="blue" size="md" icon="arrow-right" />`
- **Notice**: `<Notice type="info|success|warning|error" title="Important">content</Notice>`
- **ListCheck**: `<ListCheck><ul><li>Checkmark item 1</li><li>Item 2</li></ul></ListCheck>`
- **YouTubeEmbed**: `<YouTubeEmbed url="https://youtube.com/embed/VIDEO_ID" label="Video Title" />`
  (lazy-loading facade; accepts watch, youtu.be, embed, shorts and live URLs).
- **Tabs/Tab**: `<Tabs><Tab name="Tab 1">content</Tab><Tab name="Tab 2">content</Tab></Tabs>`
- **SeriesWidget**: `<SeriesWidget seriesName="..." seriesPosition={1} />` navigator
  for posts in a series; `currentSlug` defaults to the current page path.
- **AmazonProduct**: product card with retailer image, rating, features, pros,
  cons and important considerations. `productLink` must be a direct Amazon URL,
  never a redirect page or link shortener; the widget appends or replaces the
  tag with `growandfix20-20` automatically (see Affiliate Links).

```mdx
<AmazonProduct
  productName="ANTHBOT M9 Robot Lawn Mower"
  productDescription="RTK and camera-guided robot mower with no boundary wire."
  productFeatures={["No boundary wire", "QUADVISION obstacle detection"]}
  productLink="https://www.amazon.com/s?k=ANTHBOT+M9"
  productImage="https://m.media-amazon.com/images/I/example.jpg"
  productRating={4.5}
  recommendedBadge="Best Overall"
  importantConsiderations={["Needs a clear view of the sky for RTK"]}
  pros={["Quiet enough for night mowing"]}
  cons={["App setup takes time"]}
/>
```

### Categories & Tags Taxonomy

Use one of the existing categories; do not invent a new category without
updating this list.

| Category | Use for |
|---|---|
| `Smart Home` | Home Assistant, smart plugs, cameras, Zigbee, Matter, Wi-Fi, automation |
| `Garden & Yard` | Robot mowers, leaf blowers, lawn and garden care |
| `Home & DIY` | Air purifiers, vacuums, home appliances and DIY projects |
| `Tools & Gear` | Drills, power tools and gear for homeowners |
| `News` | Weekly smart home news digests |

Tags:

- Lowercase kebab-case only (e.g. `robot-mower`, `home-assistant`).
- 1 to 3 per post.
- Prefer specific product, brand or technology names over category echoes.
- Do not repeat the post's category as a tag when a better specific tag exists.
- Avoid vague tags: `tutorials`, `tips`, `reviews`, `comparison`, `free-tools`.

### Dates & Refresh Policy

- `date:` = original publish date. Never bump it on refresh.
- Refresh = edit `updatedDate:` only, after checking the content and making
  real changes. Never bump dates by script.
- `date` staying put is what keeps `datePublished` honest; the sitemap uses
  `updatedDate ?? date`.

### Affiliate Links

GrowAndFix participates in the Amazon Associates Program with the tag
`growandfix20-20`.

- Link directly to Amazon with that tag, for example
  `https://www.amazon.com/dp/ASIN?tag=growandfix20-20` or a search URL ending
  in `&tag=growandfix20-20`. Never use redirect pages or link shorteners, and
  never use another site's tag.
- The `AmazonProduct` widget appends or replaces the tag with
  `growandfix20-20` automatically, including when given a plain Amazon URL.
- Keep the Reader-supported / Affiliate Disclosure Notice above the first
  affiliate link in every article that has one.
- The public compliance page is `/affiliate-disclosure/`
  (`src/content/pages/affiliate-disclosure.md`). Keep it accurate.

## Validation

Run before handing off:

```bash
npm run verify
git diff --check
```

For edited posts, also confirm the character scan prints 0 and run the
`unslop-seo` check script from `.agents/skills/unslop-seo/SKILL.md` before and
after (it must print `0 hits`):

```bash
grep -c '—\|–\|“\|”\|‘\|’' <file>
```

For visual or interactive work, also verify the affected behavior at desktop
and 390px mobile widths and check the browser console.

Report what changed, any configuration still required from the user, and the
validation commands that passed. Do not claim commits, deployment, or staging
unless those actions were explicitly completed.
