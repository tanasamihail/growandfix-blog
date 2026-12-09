// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import icon from 'astro-icon';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';
import { readPostLastmodMap } from './src/utils/lastmod.ts';

/** @param {string} page */
const sitemapFilter = (page) =>
  !page.includes('/page/') &&
  !page.includes('/search') &&
  !page.includes('/tags/') &&
  !page.includes('/404');

// Per-post <lastmod> for the sitemap, from updatedDate ?? date in each
// post's frontmatter. Paths mirror the posts loader (src/utils/lastmod.ts);
// routes without an entry (home, listings, standalone pages) omit <lastmod>.
const postLastmodByPath = readPostLastmodMap(
  fileURLToPath(new URL('./src/content/posts/', import.meta.url)),
  process.env.BASE_PATH || '/',
);

// https://astro.build/config
export default defineConfig({
  // Set the site URL for production
  site: process.env.SITE_URL || 'https://www.bitdoze.com',
  base: process.env.BASE_PATH || '/',
  // Every internal URL the theme generates already ends in a slash;
  // stating it keeps routes, links, and generated files in agreement.
  trailingSlash: 'always',
  // Scope component styles by class instead of an attribute on every
  // element (same setting as the production bitdoze.com config).
  scopedStyleStrategy: 'class',
  // Dual code themes keyed off the .dark class (CSS in global.css), plus
  // aliases for languages Shiki does not name (same set as bitdoze.com).
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      langAlias: {
        env: 'dotenv',
        caddy: 'nginx',
        caddyfile: 'nginx',
        tmux: 'shellscript',
        cron: 'shellscript',
        fstab: 'ini',
        gitignore: 'ini',
        tcsh: 'shellscript',
      },
    },
  },
  
  // Configure Vite plugins and server settings
  vite: {
    plugins: [
      tailwindcss() // Reverted to simpler form, configPath removed
    ],
  },
  
  // Configure Astro integrations
  integrations: [
    mdx(),
    icon(),
    sitemap({
      filter: sitemapFilter,
      changefreq: 'weekly',
      priority: 0.7,
      /**
       * @param {import('@astrojs/sitemap').SitemapItem} item
       * @returns {import('@astrojs/sitemap').SitemapItem}
       */
      serialize(item) {
        const lastmod = postLastmodByPath.get(new URL(item.url).pathname);
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],
  
  // Prefetch links on hover for faster navigation
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
});
