// Renders a post's Portable Text to HTML for the RSS feed. Feed readers ignore
// styles.css, so this stays plain: no classes that need CSS to mean anything,
// the section break is an <hr>, and relative links and images are made absolute.
import { toHTML } from "@portabletext/to-html";

const escapeHtml = (s: string) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function portableTextToHtml(value: unknown, origin: string): string {
	if (!Array.isArray(value)) return "";
	const abs = (href: string) => (href.startsWith("/") && !href.startsWith("//") ? origin + href : href);

	const options: Parameters<typeof toHTML>[1] = {
		onMissingComponent: false,
		components: {
			marks: {
				link: ({ children, value }) => `<a href="${escapeHtml(abs(value?.href ?? ""))}">${children}</a>`,
				underline: ({ children }) => `<u>${children}</u>`,
				"strike-through": ({ children }) => `<s>${children}</s>`,
				superscript: ({ children }) => `<sup>${children}</sup>`,
				subscript: ({ children }) => `<sub>${children}</sub>`,
			},
			types: {
				break: () => "<hr>",
				htmlBlock: ({ value }) => (typeof value?.html === "string" ? value.html : ""),
				code: ({ value }) => `<pre><code>${escapeHtml(value?.code ?? "")}</code></pre>`,
				table: ({ value }) => {
					const rows: any[] = Array.isArray(value?.rows) ? value.rows : [];
					const cell = (c: any) => {
						const tag = c?.isHeader ? "th" : "td";
						const inner = toHTML(
							[{ _type: "block", style: "normal", markDefs: c?.markDefs ?? [], children: c?.content ?? [] }] as any,
							options,
						).replace(/^<p>|<\/p>$/g, "");
						return `<${tag}>${inner}</${tag}>`;
					};
					const body = rows.map((r) => `<tr>${(r?.cells ?? []).map(cell).join("")}</tr>`).join("");
					return `<table>${body}</table>`;
				},
				image: ({ value }) => {
					const src = value?.asset?.url ?? (value?.asset?._ref ? `/_emdash/api/media/file/${encodeURIComponent(value.asset._ref)}` : "");
					if (!src) return "";
					const img = `<img src="${escapeHtml(abs(src))}" alt="${escapeHtml(value.alt ?? "")}">`;
					return value.caption ? `<figure>${img}<figcaption>${escapeHtml(value.caption)}</figcaption></figure>` : img;
				},
			},
		},
	};
	return toHTML(value as any, options);
}
