# COMMANDS.md — Outside the Boxplot

All runnable commands. Source: `package.json` and `scripts/`.

---

## Tasks

| Task | Command |
|---|---|
| Install | `npm install` |
| Dev server (http://localhost:4321) | `npm run dev` |
| Production build into `dist/` | `npm run build` |
| Preview the build | `npm run preview` |
| Type check | `npm run typecheck` |
| Smoke test (pages answer, feed and sitemap parse, internal links resolve; starts its own dev server, so stop yours first) | `npm test` |
| Worker size (fails over 10 MiB gzipped, Workers Paid) | `npm run check:size` |
| Accessibility scan (axe, 6 pages at 1440 and 390; the dev server running; `CHROMIUM_PATH` if Playwright's browser isn't installed) | `npm run check:a11y` |
| Rebuild `seed/seed.json` from `seed/base.json` and `seed/content/*.md` | `npm run seed` |
| Validate the seed | `npx emdash seed --validate seed/seed.json` |
| Build and deploy by hand (CI does this on every push to `main`) | `npm run deploy` |
| Back up the database | `npx wrangler d1 export outside-the-boxplot --remote --output backup.sql` |
| Live logs | `npx wrangler tail` |
| Check vulnerabilities | `npm audit --omit=dev` |
| List available updates | `npm outdated` |

---

## Release

The version bump ships inside the release PR; the tag comes after it merges. Full steps: [the release skill](.claude/skills/release/SKILL.md).

```sh
# In the release PR: bump the version and move UNRELEASED to a dated block
npm version minor --no-git-tag-version

# After it merges, on cube's Mac (the sandbox can't push tags):
git checkout main && git pull
git tag -a vX.Y.Z <merge-sha> -m "vX.Y.Z" && git push origin vX.Y.Z
# majors only (vX.0.0):
gh release create vX.0.0 --title vX.0.0 --notes-file <(scripts/release-notes.sh X.0.0) --latest
```

---

## Notes

- `scripts/release-notes.sh X.Y.Z` prints one version's CHANGELOG block.
- The sandboxed build prints a `Noto Sans` font-provider warning; it is harmless.
