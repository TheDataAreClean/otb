# brand/

Upload-ready brand files for Outside the Boxplot. These are not served by the site (only `public/` is); pick them up from here and upload them where each one is used. Colours and type come from the tokens in `src/styles/styles.css`: the mark is `--color-accent` (#4a7c59) on `--color-bg` (#fafaf8), with IBM Plex Serif and Sans.

## icons/

| File | Use |
|---|---|
| `cms-icon-512.png`, `cms-icon-256.png`, `cms-icon.svg` | Square icon for the CMS / admin |
| `favicon.ico` | 16, 32 and 48 px in one file, transparent |
| `favicon.svg`, `favicon-16/32/48.png` | Browser tab icons, transparent |
| `favicon-192.png` | Square favicon with the paper background |
| `apple-touch-icon-180.png` | iOS home screen |
| `android-chrome-192.png`, `android-chrome-512.png` | Android / PWA icons |
| `maskable-512.png` | Maskable PWA icon (mark kept inside the 80% safe zone) |

The mark is wide (about 2:1), so square icons centre it with space above and below.

## social/

1200 × 630 px link-preview images.

| File | Use |
|---|---|
| `default.png` | Site-wide sample; a copy is served as the fallback at `public/images/og-default.png` |
| `category-{median,box,whisker,outlier}.png` | One per category page |
| `article-{category}.png` | Samples of the article layout: title, then category badge and date. The titles are placeholder text |

The site now draws these images itself on the Worker (`src/utils/og.ts`), so nothing here needs uploading. If the template changes, regenerate these samples and `public/images/og-default.png` to match.
