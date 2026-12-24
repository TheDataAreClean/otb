import type { APIRoute } from "astro";
import { getTerm } from "emdash";
import { ogResponse, OG_FALLBACK } from "../../../utils/og";

export const prerender = false;

export const GET: APIRoute = async ({ params, url }) => {
	const c = params.slug ? await getTerm("category", params.slug) : null;
	if (!c) return Response.redirect(new URL(OG_FALLBACK, url.origin).href, 302);
	return ogResponse({ title: c.label, subtitle: c.description, category: c.slug, categoryName: c.label }, url.origin);
};
