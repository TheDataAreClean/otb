import { getSeoMeta, getSiteSettings } from "emdash";
import { SITE_TITLE } from "./categories";

/** Head tags for a content entry, from the admin's SEO panel plus site settings. */
export async function entrySeo(entry: Parameters<typeof getSeoMeta>[0], url: URL) {
	const settings = await getSiteSettings();
	return getSeoMeta(entry, {
		siteTitle: settings?.title ?? SITE_TITLE,
		siteUrl: url.origin,
		path: url.pathname.replace(/\/$/, ""),
	});
}
