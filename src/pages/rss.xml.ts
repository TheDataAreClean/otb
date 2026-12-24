import type { APIRoute } from "astro";
import { getEmDashCollection, getSiteSettings } from "emdash";
import { portableTextToHtml } from "../utils/feed";
import { escapeXml } from "../utils/escape";
import { SITE_TITLE } from "../utils/categories";

export const prerender = false;

// CDATA cannot contain "]]>"; split it across two sections.
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

export const GET: APIRoute = async ({ site, url }) => {
	const siteUrl = site ?? new URL(url.origin);
	const origin = siteUrl.origin;
	const settings = await getSiteSettings();
	const siteTitle = settings?.title ?? SITE_TITLE;
	const siteTagline = settings?.tagline ?? "";

	const { entries: posts } = await getEmDashCollection("posts", {
		orderBy: { published_at: "desc" },
		limit: 20,
	});

	const published = posts.filter((p) => p.data.publishedAt);
	const items = published
		.map((post) => {
			const postUrl = new URL(`/posts/${post.id}/`, siteUrl).href;
			const terms = [...(post.data.terms?.category ?? []).slice(0, 1), ...(post.data.terms?.tag ?? [])];
			const body = portableTextToHtml(post.data.content, origin);
			return [
				"    <item>",
				`      <title>${escapeXml(post.data.title || "Untitled")}</title>`,
				`      <link>${postUrl}</link>`,
				`      <guid isPermaLink="true">${postUrl}</guid>`,
				`      <pubDate>${post.data.publishedAt!.toUTCString()}</pubDate>`,
				...terms.map((t) => `      <category>${escapeXml(t.label)}</category>`),
				`      <description>${escapeXml(post.data.excerpt || "")}</description>`,
				body ? `      <content:encoded>${cdata(body)}</content:encoded>` : null,
				"    </item>",
			]
				.filter(Boolean)
				.join("\n");
		})
		.join("\n");

	// The feed changes when the newest post does, not on every request.
	const lastBuildDate = (published[0]?.data.publishedAt ?? new Date(0)).toUTCString();

	const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <link>${siteUrl.href}</link>
    <description>${escapeXml(siteTagline)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${new URL("/rss.xml", siteUrl).href}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

	return new Response(rss, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
