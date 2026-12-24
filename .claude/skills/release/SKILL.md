---
name: release
description: Pre-push checklist and release workflow (version bump, changelog, tag, GitHub release) for Outside the Boxplot. Use before pushing or shipping a release.
---

## Pre-push checklist

### Build
- [ ] `npm run typecheck` — 0 errors
- [ ] `npm test` — smoke test passes (stop the dev server first)
- [ ] `npm run build` succeeds
- [ ] `npm run check:size` — the Worker stays under 10 MiB gzipped
- [ ] `npx emdash seed --validate seed/seed.json` passes, if the seed changed

### Pages
- [ ] `npm run dev`: home, a category, a post, /about/, /reference/, /style/, /rss.xml and the 404 render
- [ ] Browser console clean: no JS errors, no 404s
- [ ] A post's social image draws at `/og/posts/<slug>.png`

### Docs
- [ ] New npm script → COMMANDS.md; new content feature or URL → APP.md
- [ ] Anything a reader can see → CHANGELOG.md under UNRELEASED
- [ ] Shipped items removed from FUTURE.md

## Release workflow

Always the same shape, so the tag list and release page read alike.

1. **Version** (in the release PR): semver per the CHANGELOG policy. `npm version <major|minor|patch> --no-git-tag-version` sets `package.json` and `package-lock.json`. Move UNRELEASED to a block headed `## YYYY-MM-DD (vX.Y.Z)` with a one-sentence summary, then bullets.
2. **Tag** (after it merges): `vX.Y.Z`, annotated, on the release PR's merge commit on `main`, message `vX.Y.Z`. Never tag a branch commit; never move or reuse a tag.
3. **Release (major versions only):** a major (`vX.0.0`) gets a GitHub release, titled `vX.0.0`, notes the CHANGELOG block verbatim, marked latest. Minor and patch versions are tags only: no release.

The sandbox can't push tags, so Claude gives cube these commands with the merge SHA filled in:

```sh
git checkout main && git pull
git tag -a vX.Y.Z <merge-sha> -m "vX.Y.Z" && git push origin vX.Y.Z
# majors only (vX.0.0):
gh release create vX.0.0 --title vX.0.0 --notes-file <(scripts/release-notes.sh X.0.0) --latest
# fix an existing release's notes:
gh release edit vX.0.0 --notes-file <(scripts/release-notes.sh X.0.0)
```

| Part | When to increment |
|---|---|
| MAJOR | Complete visual redesign or change in site concept |
| MINOR | New feature or page type |
| PATCH | Bug fix, copy tweak, infrastructure change |

**Commit convention:** `{Type}: {description}` — `Add` `Fix` `Update` `Redesign` `Refactor` `Docs` `Chore`.

**Changelog entries** use lowercase prefixes, for what a reader sees: `feat`, `fix`, `change`, `docs`, `chore`, `refactor`.
