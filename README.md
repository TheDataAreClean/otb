# Outside the Boxplot

A digital garden for thinking out loud about data communication, at [otb.thedataareclean.com](https://otb.thedataareclean.com). [EmDash](https://github.com/emdash-cms/emdash) (an Astro CMS) on Cloudflare Workers, with D1 for content and R2 for media.

---

## Quickstart

Needs Node 24 (`.nvmrc`, what CI uses).

```sh
npm install
npm run dev      # → http://localhost:4321
```

Skip the setup wizard locally with `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`. Posts are written in the admin at [/_emdash/admin](https://otb.thedataareclean.com/_emdash/admin), not in git. Every push to `main` deploys; content saved in the admin needs no deploy.

Full command reference: [COMMANDS.md](COMMANDS.md)

---

## Top-level layout

```
src/              Astro pages, layouts, components, utils
  styles/         styles.css, the whole stylesheet; tokens in its first :root block
  pages/          Home, category, post, page, /style/, feeds, social images (og/)
  utils/          Categories, SEO, feed, social image template, token parser
seed/             Content model and starter pages (base.json + content/*.md → seed.json)
scripts/          Seed builder, release notes, Worker size check
public/           Fonts, icons, images, margin-notes script, _headers
brand/            Upload-ready icons and social images (not served)
wrangler.jsonc    Worker, D1, R2, cron, custom domain
.github/          Deploy and pull request workflows, Dependabot
```

Before v2.0.0 this was an Eleventy site on GitHub Pages; see [CHANGELOG.md](CHANGELOG.md).

---

## Docs

| File | Purpose |
|---|---|
| [README.md](README.md) | This file: what it is and how to start |
| [APP.md](APP.md) | Architecture and technical reference |
| [COMMANDS.md](COMMANDS.md) | All commands, copy-paste ready |
| [DEPLOY.md](DEPLOY.md) | First deploy, continuous deploy, domain, backups |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [FUTURE.md](FUTURE.md) | Ideas backlog |
| [AGENTS.md](AGENTS.md) | Rules, traps and checklists for AI agents and contributors |
| [CLAUDE.md](CLAUDE.md) | Imports AGENTS.md; Claude-specific notes |
| [.claude/skills/release/SKILL.md](.claude/skills/release/SKILL.md) | Pre-push checklist and release steps |
