import type { APIRoute } from "astro";
import { getSiteSettings } from "emdash";
import { ogResponse } from "../../utils/og";
import { SITE_TITLE } from "../../utils/categories";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
	const s = await getSiteSettings();
	return ogResponse(
		{ title: s?.title ?? SITE_TITLE, subtitle: s?.tagline ?? undefined },
		url.origin,
	);
};
