// Social images (og:image), drawn on the Worker with satori + resvg-wasm from the same
// template as brand/social/. Colours come from the tokens in styles.css; fonts are the
// self-hosted IBM Plex woff files in public/fonts.
import { ImageResponse } from "@cf-wasm/og/workerd";
import logoSvg from "../../public/images/logo.svg?raw";
import { categoryBySlug, DIVIDERS } from "./categories";
import { color } from "./tokens";

export const OG_FALLBACK = "/images/og-default.png";

export interface OgCard {
	title: string;
	/** Muted line under the title (site and category images) */
	subtitle?: string;
	/** Category slug: draws the badge */
	category?: string;
	/** Date line, set next to the badge (article images) */
	date?: string;
	/** Title size to start from; it shrinks to fit */
	size?: number;
}

const W = 1200;
const H = 630;
const URL_TEXT = "otb.thedataareclean.com";

const fontCache = new Map<string, Promise<ArrayBuffer>>();
const loadFont = (origin: string, file: string) => {
	let p = fontCache.get(file);
	if (!p) {
		p = fetch(new URL(`/fonts/${file}`, origin)).then((r) => {
			if (!r.ok) throw new Error(`og: font ${file} ${r.status}`);
			return r.arrayBuffer();
		});
		p.catch(() => fontCache.delete(file));
		fontCache.set(file, p);
	}
	return p;
};

// Box-plot icons, as in Badge.astro (48x24 here, 20x10 there)
const ICONS: Record<string, string> = {
	median: `<rect x="2" y="1" width="16" height="8" stroke="C" stroke-width="1.5" fill="none"/><line x1="10" y1="1" x2="10" y2="9" stroke="C" stroke-width="1.5"/>`,
	box: `<rect x="2" y="1" width="16" height="8" fill="C" opacity="0.35"/><rect x="2" y="1" width="16" height="8" fill="none" stroke="C" stroke-width="1.5"/>`,
	whisker: `<line x1="1" y1="5" x2="5" y2="5" stroke="C" stroke-width="1.5"/><line x1="1" y1="3" x2="1" y2="7" stroke="C" stroke-width="1.5"/><rect x="5" y="1" width="10" height="8" stroke="C" stroke-width="1.5" fill="none"/><line x1="15" y1="5" x2="19" y2="5" stroke="C" stroke-width="1.5"/><line x1="19" y1="3" x2="19" y2="7" stroke="C" stroke-width="1.5"/>`,
	outlier: `<line x1="1" y1="5" x2="13" y2="5" stroke="C" stroke-width="1.5"/><line x1="1" y1="3" x2="1" y2="7" stroke="C" stroke-width="1.5"/><circle cx="17" cy="5" r="2.5" fill="C"/>`,
};

const svgUri = (svg: string) => `data:image/svg+xml;base64,${btoa(svg)}`;

// Rough word-wrap, to pick a title size before drawing (satori can't measure)
function lineCount(text: string, size: number, width: number): number {
	const perLine = Math.floor(width / (size * 0.5));
	let lines = 1;
	let used = 0;
	for (let word of text.split(/\s+/)) {
		while (word.length > perLine) {
			if (used > 0) lines++;
			word = word.slice(perLine);
			used = 0;
		}
		const need = (used ? 1 : 0) + word.length;
		if (used + need > perLine) {
			lines++;
			used = word.length;
		} else used += need;
	}
	return lines;
}

function titleSize(text: string, start: number): number {
	for (let s = start; s >= 40; s -= 4) if (lineCount(text, s, 1008) <= 3) return s;
	return 40;
}

type N = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): N => ({
	type,
	props: { style: { display: "flex", ...style }, children, ...extra },
});

export async function renderOg(card: OgCard, origin: string): Promise<Response> {
	const [serif, sans, sansMed] = await Promise.all([
		loadFont(origin, "ibm-plex-serif-latin-400-normal.woff"),
		loadFont(origin, "ibm-plex-sans-latin-400-normal.woff"),
		loadFont(origin, "ibm-plex-sans-latin-500-normal.woff"),
	]);

	const accent = color("--color-accent");
	const accentDark = color("--color-accent-dark");
	const pale = color("--color-accent-pale");
	const muted = color("--color-text-muted");
	const text = color("--color-text");
	const divider = color("--color-divider");
	const bg = color("--color-bg");

	// Grid: a 32px square, one hairline on its top and left edges, tiled
	const gridTile = svgUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M0 1H32M1 0V32" stroke="rgb(184,216,176)" stroke-opacity="0.10" stroke-width="2" fill="none"/></svg>`,
	);
	const logo = svgUri(logoSvg.replaceAll("currentColor", accent));
	const rule = svgUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="1008" height="10" viewBox="0 0 680 10" preserveAspectRatio="none"><path d="${DIVIDERS[0]}" fill="none" stroke="${divider}" stroke-width="1.5" stroke-linecap="round"/></svg>`,
	);

	const cat = card.category ? categoryBySlug[card.category] : undefined;
	const badge = cat
		? el(
				"div",
				{
					alignItems: "center",
					alignSelf: "flex-start",
					padding: "9px 18px 10px",
					borderRadius: 6,
					background: pale,
					color: accentDark,
					fontFamily: "IBM Plex Sans",
					fontWeight: 500,
					fontSize: 24,
					lineHeight: 1,
					letterSpacing: "0.07em",
					textTransform: "uppercase",
				},
				[
					el("img", { marginRight: 8 }, undefined, {
						width: 48,
						height: 24,
						src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="24" viewBox="0 0 20 10" color="${accentDark}">${ICONS[cat.slug].replaceAll('"C"', `"${accentDark}"`)}</svg>`),
					}),
					el("div", {}, cat.name),
				],
			)
		: null;

	const size = titleSize(card.title, card.size ?? 84);
	const title = el(
		"div",
		{
			fontFamily: "IBM Plex Serif",
			fontWeight: 400,
			fontSize: size,
			lineHeight: 1.2,
			letterSpacing: "-0.025em",
			color: text,
			marginTop: badge && !card.date ? 22 : 0,
			lineClamp: 3,
			wordBreak: "break-word",
			maxWidth: 1008,
		},
		card.title,
	);
	const mutedStyle = { fontFamily: "IBM Plex Sans", fontWeight: 400, color: muted };
	const content: N[] = [];
	if (badge && !card.date) content.push(badge);
	content.push(title);
	if (card.subtitle) content.push(el("div", { ...mutedStyle, fontSize: 27, lineHeight: 1.5, marginTop: 10, lineClamp: 2 }, card.subtitle));
	if (card.date)
		content.push(
			el("div", { alignItems: "center", marginTop: 20 }, [
				...(badge ? [el("div", { marginRight: 22 }, [badge])] : []),
				el("div", { ...mutedStyle, fontSize: 24, lineHeight: 1.5 }, card.date),
			]),
		);

	const tree = el(
		"div",
		{ width: W, height: H, position: "relative", backgroundColor: bg, backgroundImage: `url(${gridTile})`, backgroundSize: "32px 32px" },
		[
			el("div", { position: "absolute", left: 96, right: 96, top: 64, bottom: 72, flexDirection: "column" }, [
				el("img", {}, undefined, { src: logo, width: 56 * (69 / 22), height: 56 }),
				el("div", { flexGrow: 1, minHeight: 36 }),
				el("div", { flexDirection: "column" }, content),
				el("div", { flexDirection: "column", paddingTop: 20 }, [
					el("img", {}, undefined, { src: rule, width: 1008, height: 10 }),
					el("div", { ...mutedStyle, color: accent, fontSize: 22, letterSpacing: "0.02em", marginTop: 12 }, URL_TEXT),
				]),
			]),
		],
	);

	return ImageResponse.async(tree as never, {
		width: W,
		height: H,
		format: "png",
		fonts: [
			{ name: "IBM Plex Serif", data: serif, weight: 400, style: "normal" },
			{ name: "IBM Plex Sans", data: sans, weight: 400, style: "normal" },
			{ name: "IBM Plex Sans", data: sansMed, weight: 500, style: "normal" },
		],
		headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
	});
}

/** Render, or redirect to the static default image if drawing fails for any reason. */
export async function ogResponse(card: OgCard, origin: string): Promise<Response> {
	try {
		return await renderOg(card, origin);
	} catch (err) {
		console.error("og image failed, serving the default", err);
		return Response.redirect(new URL(OG_FALLBACK, origin).href, 302);
	}
}
