# DEPLOY.md — Cloudflare

Needs a Cloudflare account with the domain's DNS on it. Check Cloudflare's current pricing and limits for Workers, D1 and R2 before relying on the free plan. The Worker bundle is about 6.2 MiB gzipped (`npm run check:size` prints it, and fails over 10 MiB), so confirm your plan's Worker size limit; the first deploy succeeded on this account.

## First deploy

1. `npm install`
2. `npx wrangler login`
3. `npm run deploy` — builds, then deploys. The first run creates the D1 database `outside-the-boxplot` and the R2 bucket `outside-the-boxplot-media` named in `wrangler.jsonc`. If it asks you to create them by hand: `npx wrangler d1 create outside-the-boxplot` and `npx wrangler r2 bucket create outside-the-boxplot-media`.
4. The `routes` entry in `wrangler.jsonc` attaches `otb.thedataareclean.com` as a custom domain. Turn off GitHub Pages first (repo Settings → Pages) so it releases the domain, and delete any old DNS record for it.
5. Open `https://otb.thedataareclean.com/_emdash/admin` and finish the setup wizard (create the admin account). It loads `seed/seed.json`: the Posts and Pages collections, the four categories, the menu, and the About and Reference pages.

## Continuous deploy

`.github/workflows/deploy.yml` type-checks, builds, checks the Worker size and deploys on every push to `main` (or by hand: Actions → Deploy to Cloudflare → Run workflow), then requests the home page until it answers 200. Merging a pull request is what deploys, so the pull request check has to be green first. Add repo secrets `CLOUDFLARE_API_TOKEN` (a token with *Edit Cloudflare Workers* permission; if a deploy complains about D1, R2 or KV, add Edit permission for that product to the token) and `CLOUDFLARE_ACCOUNT_ID`. Content changes in the admin do not need a deploy; only code and `seed/` changes do, and the seed only runs at first setup.

## Domain, passkeys and the staging flag

- `wrangler.jsonc` pins `EMDASH_SITE_URL` to `https://otb.thedataareclean.com`, so passkeys are always created for the real domain. Create the admin account at `https://otb.thedataareclean.com/_emdash/admin`, not on the `workers.dev` address (a passkey only works on the address it was made on).
- If you ever lock yourself out, the admin account lives in D1 (`users`, `credentials`); clearing those rows and the `emdash:setup_complete` option re-opens the setup wizard.
- Setup turns on a **staging** flag, which adds `noindex` to every page. Turn it off in the admin (Settings, General) when you want search engines to list the site.

## Writing

Each post gets one **Category** (Median, Box, Whisker, Outlier) and an **Excerpt**. Callouts and margin notes are HTML blocks, and the section break is a Divider block; see `/reference/`.

## Local development

`npm run dev` → http://localhost:4321. Open `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` to skip the setup wizard locally. Local data is a throwaway.

## Backups

`.github/workflows/backup.yml` exports the D1 database on the 2nd of every month (and on demand: Actions → Backup → Run workflow) into the private R2 bucket `otb-backups` under `d1/`. The `CLOUDFLARE_API_TOKEN` secret needs Edit access to D1 and R2 for it. By hand: `npx wrangler d1 export outside-the-boxplot --remote --output backup.sql`. `npx emdash export-seed` gives the schema and content as a seed file. To restore into a local database: `npx wrangler d1 execute outside-the-boxplot --local --file backup.sql`.

## SEO and social defaults

Head tags (description, Open Graph, Twitter card, JSON-LD, canonical) come from EmDash's `EmDashHead` and `getSeoMeta`. Social images are generated: every page points at `/og/site.png`, `/og/category/<slug>.png` or `/og/posts/<slug>.png`, drawn on the Worker from the template in `src/utils/og.ts` (title, category badge and date come from the content; colours from the tokens in `styles.css`). A post's SEO-panel image overrides its generated one, and if drawing fails the route redirects to `public/images/og-default.png`, so the admin's default social image is no longer needed. Set the other site-wide values in the admin under Settings → SEO: title separator, Search Console/Bing verification, and the AI-crawler opt-out. Per entry, the SEO panel in the editor overrides title, description, image and canonical, and its noindex flag keeps a page out of the sitemap. The Reference page is flagged noindex.
