import type { APIRoute } from "astro";
import { categoryBySlug } from "../../../utils/categories";
import { ogResponse, OG_FALLBACK } from "../../../utils/og";

export const prerender = false;

export const GET: APIRoute = async ({ params, url }) => {
	const c = categoryBySlug[params.slug ?? ""];
	if (!c) return Response.redirect(new URL(OG_FALLBACK, url.origin).href, 302);
	return ogResponse({ title: c.name, subtitle: c.description, category: c.slug }, url.origin);
};
