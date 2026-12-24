# AGENTS.md — Outside the Boxplot

Operating manual for AI agents and contributors (Claude Code reads it through CLAUDE.md). Architecture: [APP.md](APP.md). Commands: [COMMANDS.md](COMMANDS.md). Deploy: [DEPLOY.md](DEPLOY.md). Releases: [the release skill](.claude/skills/release/SKILL.md).

---

## Quick facts

- **Stack:** EmDash (Astro CMS) on Cloudflare Workers · D1 · R2 · vanilla CSS
- **Live:** https://otb.thedataareclean.com (Worker on Workers Paid; about 6.2 MiB gzipped)
- **Local dev:** `npm run dev` → http://localhost:4321; skip setup with `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`
- **Deploy:** push to `main` → GitHub Action builds and runs `wrangler deploy`. Content is edited in the admin, not git
- **Node:** 24, from `.nvmrc`

---

## Before you push

- `npm run typecheck`, `npm test`, `npm run build` and `npm run check:size` pass (the pull request check runs all four)
- With the dev server running, `npm run check:a11y` finds no violations (CI can't run it)
- `npm run dev`: home, a category, a post, /about/, /reference/, /style/, /rss.xml and the 404 render
- `npx emdash seed --validate seed/seed.json` passes if the seed changed

The full checklist is in [the release skill](.claude/skills/release/SKILL.md).

---

## Common traps

- **Seed runs once.** `seed/seed.json` is applied by the first-run wizard only. Editing it changes nothing on the live site; use the admin (or add a migration of your own).
- **`seed/seed.json` is generated** — edit `seed/base.json` or `seed/content/*.md`, then `npm run seed`.
- **Categories and tags** are managed in the admin. `seed/base.json` and `src/utils/categories.ts` carry the original four (browse labels, icons, order): change both together.
- **Never change `wrangler.jsonc` names** (D1, R2) after the first deploy; that points the site at a new empty database.
- **Tokens live in the first `:root` block** of `src/styles/styles.css`. Hex values belong there only. `/style/` parses that block and fails the build on any line that isn't `--name: value; /* note */` or a `/* — Group — */` comment.
- **Callouts, margin notes** are HTML blocks; the **section break** is the `break` block overridden in `Break.astro`. HTML is sanitized — stick to `div`, `aside`, `class`, `data-*`.
- **Passkeys are tied to the address they were created on.** `EMDASH_SITE_URL` in `wrangler.jsonc` pins the real domain; never set up or sign in on the `workers.dev` address.
- **Setup sets `site:staging`**, which adds `noindex` everywhere until it is switched off in the admin.
- The sandboxed build prints a `Noto Sans` font-provider warning (it can't reach the network); it is harmless. The site itself loads no third-party fonts.

---

## Review triggers

- **New page template:** one `h1`, and it goes through `Base.astro` so canonical, robots and the skip link come with it.
- **New category:** the two places above.
- **New npm script:** COMMANDS.md.
- **New content feature or URL change:** APP.md.
- **Anything a reader can see:** CHANGELOG.md under UNRELEASED.
- **New dependency or EmDash upgrade:** `npm run check:size`.

---

## Constraints

- Never commit `.env`, `.dev.vars`, `data.db` or Cloudflare tokens.
- Never hardcode a colour outside the token block.
- No third-party fonts or scripts.
- Content changes made in the admin are never tagged as releases.

---

## Standard

This site follows the shared site standard (the `site-standard` skill: rule ids D, T, C, U, P, A, S, Q, R, V, B, Y). Opt-outs:

- **S4:** no `npm audit` gate in CI: the high advisories in `domutils` and `parse5` (through EmDash and its packages) have no fix.

---

## Releases

Semver per the CHANGELOG policy; every version gets an annotated tag; only a **major** version (`vX.0.0`) also gets a GitHub release, whose notes are its CHANGELOG block; minor and patch versions are tags only. Steps, including the commands cube runs (the sandbox can't push tags): [the release skill](.claude/skills/release/SKILL.md).

**Commit convention:** `{Type}: {description}` — `Add` `Fix` `Update` `Redesign` `Refactor` `Docs` `Chore`.

**Branches and PRs (V6):** a branch is `type/area-what`, lowercase with hyphens (`feat/series-picker`, `fix/menu-overlap`, `chore/standard-rollout`), with `type` one of `feat` `fix` `docs` `chore` `perf` `a11y` `refactor` `release`. One PR, one purpose; the PR title is `Type: what changed`. Delete the branch after merge.
