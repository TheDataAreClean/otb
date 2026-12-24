// Categories are managed in the admin. What's here is the extra for the original four (browse
// label, icon) and their order; a category added in the admin gets the default icon and label.
// Keep the four in step with seed/base.json.
export const SITE_TITLE = "Outside the Boxplot";

// Box-plot icons (viewBox 0 0 20 10), drawn in currentColor. Used by Badge.astro and the social images.
export const ICONS: Record<string, string> = {
	median: `<rect x="2" y="1" width="16" height="8" stroke="currentColor" stroke-width="1.5" fill="none"/><line x1="10" y1="1" x2="10" y2="9" stroke="currentColor" stroke-width="1.5"/>`,
	box: `<rect x="2" y="1" width="16" height="8" fill="currentColor" opacity="0.35"/><rect x="2" y="1" width="16" height="8" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
	whisker: `<line x1="1" y1="5" x2="5" y2="5" stroke="currentColor" stroke-width="1.5"/><line x1="1" y1="3" x2="1" y2="7" stroke="currentColor" stroke-width="1.5"/><rect x="5" y="1" width="10" height="8" stroke="currentColor" stroke-width="1.5" fill="none"/><line x1="15" y1="5" x2="19" y2="5" stroke="currentColor" stroke-width="1.5"/><line x1="19" y1="3" x2="19" y2="7" stroke="currentColor" stroke-width="1.5"/>`,
	outlier: `<line x1="1" y1="5" x2="13" y2="5" stroke="currentColor" stroke-width="1.5"/><line x1="1" y1="3" x2="1" y2="7" stroke="currentColor" stroke-width="1.5"/><circle cx="17" cy="5" r="2.5" fill="currentColor"/>`,
};

export const categories = [
	{ name: "Median", slug: "median", description: "Essays I have thought through for a while.", browse: "More essays" },
	{ name: "Box", slug: "box", description: "Longer pieces that take a topic apart.", browse: "More analysis" },
	{ name: "Whisker", slug: "whisker", description: "Things worth exploring or trying.", browse: "More recommendations" },
	{ name: "Outlier", slug: "outlier", description: "Rough ideas and open questions.", browse: "More rough ideas" },
] as const;

export const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

/** For a category added in the admin: a plain box. */
export const DEFAULT_ICON = `<rect x="2" y="1" width="16" height="8" stroke="currentColor" stroke-width="1.5" fill="none"/>`;

export const DIVIDERS = [
	"M 0,4 C 90,2 230,6 390,3 C 510,2 610,5 680,4",
	"M 0,5 C 110,3 250,7 390,4 C 500,2 605,6 680,5",
	"M 0,4 C 85,6 210,2 360,5 C 475,3 585,6 680,4",
	"M 0,5 C 130,3 270,7 410,4 C 515,3 600,6 680,5",
	"M 0,4 C 100,3 220,5 400,4 C 500,3 605,5 680,4",
];

export const formatDate = (d: Date) =>
	d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
