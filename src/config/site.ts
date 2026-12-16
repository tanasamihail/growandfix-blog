import logo from "@assets/favicons/growandfix-logo.png";
import logoDark from "@assets/favicons/growandfix-logo-dark.png";

/**
 * Central site configuration — the single place for identity, homepage copy,
 * navigation labels, page headings, and feature toggles.
 *
 * Structural data stays in sibling config files:
 * - src/config/menu.json    header and footer navigation links
 * - src/config/social.json  public social profiles
 * - src/config/config.json  contact details and the contact form endpoint
 */
export const siteConfig = {
  // ---------------------------------------------------------------------------
  // Identity
  // ---------------------------------------------------------------------------
  lang: "en",
  locale: "en_US",
  title: "GrowAndFix",
  brandName: "GrowAndFix",
  logo,
  logoDark,
  logoWidth: 160,
  logoHeight: 50,
  logoText: "GrowAndFix",
  author: "Misho (Mihail)",
  description: "Practical home, garden, DIY and smart home guides, tested in a real house and a real garden.",
  /** Paragraph under the hero headline and in the empty-blog hero. */
  heroDescription: "Honest reviews and step-by-step guides for smart home gear, garden tools and DIY projects — every pick used in a real home and garden first.",
  footerDescription: "Practical home, garden, DIY and smart home guides, tested in a real house and a real garden.",
  ogImage: "/images/og-image.png",
  postsPerPage: 11,

  // ---------------------------------------------------------------------------
  // Hero section
  // ---------------------------------------------------------------------------
  hero: {
    /** Headline is split so the accent phrase can be highlighted in the brand color. */
    title: "Practical home and garden gear",
    titleAccent: "actually tested",
    /** Primary call to action; href is root-relative and base-aware at render time. */
    primaryCta: { label: "Browse all guides", href: "/blog/" },
    /** Secondary in-page jump; only rendered when a Learning Paths section exists. */
    secondaryCta: { label: "Find your topic", href: "#learning-paths" },
    /** Labels for the proof counts; `author` is used when the count is 1. */
    statsLabels: {
      guides: "tested guides",
      topics: "topics to explore",
      author: "author testing gear",
      authors: "authors testing gear",
    },
  },

  // ---------------------------------------------------------------------------
  // Homepage sections
  // ---------------------------------------------------------------------------
  homepage: {
    showFeaturedPosts: true,
    showTaxonomyCards: true,
    showPopularTopics: true,

    /** Editor's picks from posts flagged `featured: true`. */
    featured: {
      limit: 3,
      title: "Editor's picks",
      description: "The guides worth starting with.",
    },

    /** Newest posts that are not in the hero, featured grid, or a series. */
    latest: {
      limit: 6,
      title: "Latest guides",
      actionLabel: "View all guides",
    },

    /** Series in position order plus the largest categories. */
    learningPaths: {
      title: "Browse by topic",
      description: "Go deep on one room, one tool, or one part of the garden.",
      actionLabel: "Browse series",
    },

    /** Tag-driven topic columns; labels are matched case-insensitively. */
    popularTopics: {
      title: "Popular topics",
      description: "Browse posts by topic",
      tags: ["Home Assistant", "Robot Mowers", "Air Purifiers"],
      postsPerTag: 4,
    },

    /** Compact taxonomy row. `icon` accepts any Astro Icon / Iconify name. */
    explore: {
      title: "Explore Content",
      description: "Browse our content by category, author, or tag",
      cards: [
        {
          href: "/categories/",
          title: "Categories",
          description: "Smart home, garden, DIY and tools",
          icon: "mdi:folder-multiple-outline",
        },
        {
          href: "/authors/",
          title: "Authors",
          description: "The person testing the gear",
          icon: "mdi:account-group-outline",
        },
        {
          href: "/tags/",
          title: "Tags",
          description: "Products, protocols and problems",
          icon: "mdi:tag-outline",
        },
      ],
    },
  },

  // ---------------------------------------------------------------------------
  // Footer
  // ---------------------------------------------------------------------------
  footer: {
    exploreTitle: "Explore",
    latestTitle: "Latest Posts",
  },

  // ---------------------------------------------------------------------------
  // Listing and utility pages
  // `title` is the visible heading (and the SEO title prefix), `description` is
  // the meta description, and `subline` is the visible line under the heading.
  // ---------------------------------------------------------------------------
  pages: {
    blog: {
      title: "Guides",
      description: "Every GrowAndFix guide: smart home, garden, DIY and tools, tested at home first.",
      subline: "Honest reviews and step-by-step guides, tested in a real house and a real garden.",
    },
    categories: {
      title: "Categories",
      description: "Browse all categories of posts on our blog",
      subline: "Browse posts by category",
    },
    tags: {
      title: "Tags",
      description: "Browse all tags and topics on our blog",
      subline: "Browse posts by tag",
    },
    authors: {
      title: "Authors",
      description: "Meet our authors and browse their posts",
      subline: "Meet our content creators and browse their posts",
    },
    series: {
      title: "Article Series",
      description: "Browse our collection of article series on various topics",
      subline: "Browse our collection of multi-part article series on various topics",
    },
    contact: {
      title: "Contact",
      description: "Questions, corrections, or a product you think we should test? Email GrowAndFix.",
      subline: "I read everything and answer as fast as the garden allows.",
    },
    search: {
      title: "Search",
      description: "Search GrowAndFix guides and reviews",
      placeholder: "Search guides, reviews, products...",
      label: "Search guides",
      noResults: "No results found. Try a different search term.",
    },
    notFound: {
      title: "404 - Page Not Found",
      description: "The page you're looking for doesn't exist.",
      heading: "404",
      subheading: "Page Not Found",
      message: "The page you're looking for doesn't exist or has been moved.",
      homeLabel: "Go Home",
      blogLabel: "Browse Blog",
    },
  },

  // ---------------------------------------------------------------------------
  // Assets and indexing policy
  // ---------------------------------------------------------------------------
  favicons: {
    svg: "/favicon.svg",
    ico: "/favicon.ico",
  },
  noindex: {
    tags: true,
    categories: false,
    authors: false,
  },
} as const;

export type SiteConfig = typeof siteConfig;
