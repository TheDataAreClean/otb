import { getTaxonomyTermsWithCacheHint } from "emdash";
import { categories } from "./categories";

/** The admin's categories: the original four in their usual order, then the rest by name. */
export async function getCategories() {
	const { data: terms, cacheHint } = await getTaxonomyTermsWithCacheHint("category");
	const rank = (slug: string) => {
		const i = categories.findIndex((c) => c.slug === slug);
		return i < 0 ? categories.length : i;
	};
	const list = terms
		.map((t) => ({ slug: t.slug, name: t.label, description: t.description ?? "" }))
		.sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name));
	return { categories: list, cacheHint };
}
