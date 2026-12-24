import type { APIRoute } from "astro";
import { getEmDashEntry } from "emdash";
import { formatDate } from "../../../utils/categories";
import { ogResponse, OG_FALLBACK } from "../../../utils/og";

export const prerender = false;

export const GET: APIRoute = async ({ params, url }) => {
	const { entry: post } = await getEmDashEntry("posts", params.slug ?? "");
	if (!post) return Response.redirect(new URL(OG_FALLBACK, url.origin).href, 302);
	const date = post.data.publishedAt;
	return ogResponse(
		{
			title: post.data.title,
			category: post.data.terms?.category?.[0]?.slug,
			categoryName: post.data.terms?.category?.[0]?.label,
			date: date ? formatDate(date) : undefined,
			size: 62,
		},
		url.origin,
	);
};
