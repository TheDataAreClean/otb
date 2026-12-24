# APP.md — Outside the Boxplot

Architecture and technical reference. Commands: [COMMANDS.md](COMMANDS.md). Deploy: [DEPLOY.md](DEPLOY.md).

## Architecture at a glance

Astro (server output) on Cloudflare Workers with the EmDash integration. Content lives in D1, media in R2, both bound in `wrangler.jsonc`. There is no build-time content step.

## Stack

| Part | What |
|---|---|
| Framework | Astro 7 (server output) + EmDash 1.7 |
| Runtime | Cloudflare Workers (Paid), Node 24 for builds |
| Data | D1 (content), R2 (media) |
| Social images | `@cf-wasm/og` on the Worker |
| CSS | One vanilla stylesheet, tokens in its first `:root` |
| CI | `deploy.yml` on push to `main`; `check.yml` on pull requests; Dependabot monthly |

## Layout

```
astro.config.mjs        Astro + EmDash (d1 + r2 bindings)
wrangler.jsonc          Worker, D1, R2, cron, custom domain
src/middleware.ts       Adds the security headers to every response (src/utils/headers.ts)
src/worker.ts           Worker entry (EmDash handler + scheduled publishing)
src/live.config.ts      EmDash content loader
src/layouts/Base.astro  HTML shell: head, nav, footer
src/pages/              admin (redirect), index, category/[slug], posts/[slug], [slug] (pages), style, rss.xml, feed.xml (redirect), 404
src/components/         Badge, FilterNav, PostList, Break, Body
src/utils/categories.ts The four categories, their icons, dividers, site title, date format
src/utils/seo.ts        Head tags for a post or page (wraps getSeoMeta)
src/utils/escape.ts     One XML/HTML escaper, for the feed
src/utils/feed.ts       Portable Text → HTML for the RSS feed
src/utils/tokens.ts     Parses styles.css :root at build time → /style/
src/styles/styles.css   All styles; tokens in the first :root block
public/                 Favicon, icons, manifest, images, js/margin-notes.js, _headers (cache rules)
src/utils/og.ts          Social image template (satori + resvg-wasm); routes in src/pages/og/
public/fonts/           Self-hosted IBM Plex: woff2 for the site (@font-face in styles.css), woff for the social images
brand/                  Upload-ready icons and social images (not served; see brand/README.md)
seed/                   base.json + content/*.md → seed.json (first setup only)
scripts/build-seed.mjs  Builds seed.json
```

## URLs

`/` list · `/category/{slug}/` · `/tag/{slug}/` · `/posts/{slug}/` · `/{slug}/` for pages (`/about/`, `/reference/`) · `/style/` (design tokens, read from the CSS, noindex, not in the nav) · `/rss.xml` (RSS 2.0, full post text; `/feed.xml` redirects to it) · `/sitemap.xml` and `/robots.txt` from EmDash · `/_emdash/admin` (`/admin` redirects to it).

## Categories

Categories and tags are the `category` and `tag` taxonomies, managed in the admin (**Categories** and **Tags** in the menu) and set on a post under **Taxonomies** in the editor sidebar, which appears once the post has been saved. A post shows its first category as a badge and all its tags under the text; each category and tag has its own page, and both go in the RSS as `<category>`. `median`, `box`, `whisker` and `outlier` also have an icon, a browse label and a fixed order in `src/utils/categories.ts`; a category added in the admin gets a plain box icon.

## Content features

| Feature | In the editor |
|---|---|
| Callout | HTML block: `<div class="callout callout--note">` or `callout--warning` |
| Margin note | HTML block: `<aside class="margin-note" data-anchor="phrase">`, directly above its paragraph; `public/js/margin-notes.js` highlights the phrase |
| Section break | Divider block (line). `Break.astro` draws it as the hand-drawn line |
| Draft | EmDash draft status; drafts are not public |
| Footnotes, heading anchors | Not supported |

HTML blocks are sanitized by EmDash (`div`, `aside`, `class`, `data-*` are allowed).

In the editor, set a callout or margin-note HTML block to **Inline** rendering (the default isolated frame ignores site CSS). The About and Reference pages are seeded as native blocks (headings, lists, table, quote, code, image, dividers), so all their text is editable.

## Accessibility and head tags

Every page has one `h1` (the home page's is visually hidden) and a skip-to-content link in `Base.astro`. Head tags come from EmDash (`EmDashHead`, `getSeoMeta`); `Base.astro` adds a canonical URL on list pages and takes `robots` from the SEO panel. The `theme-color` meta tag is read from the `--color-accent` token.

## Dropped in v2.0.0

Eleventy, GitHub Pages, Sveltia CMS, generated OG/icon images, the Atom feed (now RSS 2.0), heading anchors, footnotes.

## `/style/` token parser

`src/utils/tokens.ts` fails the build on any line in the first `:root` block of `styles.css` that isn't `--name: value; /* note */` or a `/* — Group — */` comment. Tokens appear by name prefix (`--font-`, `--text-`, `--leading-`, `--space-`, `--color-`, `--radius-`, and `--max-width`/`--grid-size`/`--margin-note*`); any other prefix needs adding to `tokens.ts`.
