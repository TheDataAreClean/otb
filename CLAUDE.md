# CLAUDE.md — Outside the Boxplot

Operating manual for Claude. Architecture: [APP.md](APP.md). Commands: [COMMANDS.md](COMMANDS.md). Deploy: [DEPLOY.md](DEPLOY.md).

## Quick facts

- **Stack:** EmDash (Astro CMS) on Cloudflare Workers · D1 · R2 · vanilla CSS
- **Local dev:** `npm run dev` → http://localhost:4321; skip setup with `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`
- **Deploy:** push to `main` → GitHub Action builds and runs `wrangler deploy`. Content is edited in the admin, not git

## Common traps

- **Seed runs once.** `seed/seed.json` is applied by the first-run wizard only. Editing it changes nothing on the live site; use the admin (or add a migration of your own).
- **`seed/seed.json` is generated** — edit `seed/base.json` or `seed/content/*.md`, then `npm run seed`.
- **Categories** live in `seed/base.json` and `src/utils/categories.ts` (names, descriptions, icons). Change both together.
- **Never change `wrangler.jsonc` names** (D1, R2) after the first deploy; that points the site at a new empty database.
- **Tokens live in the first `:root` block** of `src/styles/styles.css`. Hex values belong there only. `/style/` parses that block and fails the build on any line that isn't `--name: value; /* note */` or a `/* — Group — */` comment.
- **Callouts, margin notes** are HTML blocks; the **section break** is the `break` block overridden in `Break.astro`. HTML is sanitized — stick to `div`, `aside`, `class`, `data-*`.
- **Passkeys are tied to the address they were created on.** `EMDASH_SITE_URL` in `wrangler.jsonc` pins the real domain; never set up or sign in on the `workers.dev` address.
- **Setup sets `site:staging`**, which adds `noindex` everywhere until it is switched off in the admin.
- **Never commit** `.env`, `.dev.vars`, `data.db` or Cloudflare tokens.
- The sandboxed build prints a `Noto Sans` font-provider warning (it can't reach the network); it is harmless. The site itself loads no third-party fonts.

## Review triggers

- New page template → one `h1`, and it goes through `Base.astro` so canonical, robots and the skip link come with it. New category → the two places above. New npm script → COMMANDS.md. New content feature → APP.md. New feature → CHANGELOG.md UNRELEASED. URL changes → APP.md.

## Pre-push checklist

- [ ] `npm run build` succeeds (the PR check also runs `npm run typecheck` and `npm run check:size`)
- [ ] `npm run dev`: home, a category, a post, /about/, /reference/, /rss.xml, 404 all render
- [ ] `npx emdash seed --validate seed/seed.json` passes if the seed changed

**Commit convention:** `{Type}: {description}` — `Add` `Fix` `Update` `Redesign` `Refactor` `Docs` `Chore`.

## Releases and tags

Always the same shape, so the tag list and release page read alike:

1. **Version:** semver per the CHANGELOG policy. Set `version` in `package.json` and `package-lock.json` (top two entries), and move UNRELEASED to a block headed `## YYYY-MM-DD (vX.Y.Z)` with a one-sentence summary, then bullets, in the release PR.
2. **Tag:** `vX.Y.Z`, annotated, on the release PR's merge commit on `main`, with the message `vX.Y.Z`: `git tag -a vX.Y.Z <merge-sha> -m "vX.Y.Z" && git push origin vX.Y.Z`. Never tag a branch commit; never move or reuse a tag.
3. **Release:** title `vX.Y.Z`, notes are the CHANGELOG block verbatim, newest release marked latest: `gh release create vX.Y.Z --title vX.Y.Z --notes-file <(scripts/release-notes.sh X.Y.Z) --latest`. To fix an existing release: `gh release edit vX.Y.Z --notes-file <(scripts/release-notes.sh X.Y.Z)`.
4. Release in version order; one release per tag. Claude's sandbox cannot push tags, so Claude gives cube these commands with the merge SHA filled in.
