import type { APIRoute } from "astro";
import { getEmDashCollection, getSiteSettings } from "emdash";
import { portableTextToHtml } from "../utils/feed";

export const prerender = false;

const escapeXml = (s: string) =>
	s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");

// CDATA cannot contain "]]>"; split it across two sections.
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

export const GET: APIRoute = async ({ site, url }) => {
	const siteUrl = site ?? new URL(url.origin);
	const origin = siteUrl.origin;
	const settings = await getSiteSettings();
	const siteTitle = settings?.title ?? "Outside the Boxplot";
	const siteTagline = settings?.tagline ?? "";

	const { entries: posts } = await getEmDashCollection("posts", {
		orderBy: { published_at: "desc" },
		limit: 20,
	});

	const published = posts.filter((p) => p.data.publishedAt);
	const items = published
		.map((post) => {
			const postUrl = new URL(`/posts/${post.id}/`, siteUrl).href;
			const category = post.data.terms?.category?.[0];
			const body = portableTextToHtml(post.data.content, origin);
			return [
				"    <item>",
				`      <title>${escapeXml(post.data.title || "Untitled")}</title>`,
				`      <link>${postUrl}</link>`,
				`      <guid isPermaLink="true">${postUrl}</guid>`,
				`      <pubDate>${post.data.publishedAt!.toUTCString()}</pubDate>`,
				category ? `      <category>${escapeXml(category.label)}</category>` : null,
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
