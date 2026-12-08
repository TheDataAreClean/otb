import type { APIRoute } from "astro";
import { getSiteSettings } from "emdash";
import { ogResponse } from "../../utils/og";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
	const s = await getSiteSettings();
	return ogResponse(
		{ title: s?.title ?? "Outside the Boxplot", subtitle: s?.tagline ?? undefined },
		url.origin,
	);
};
