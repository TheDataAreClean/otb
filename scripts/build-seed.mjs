// Builds seed/seed.json from seed/base.json plus seed/content/*.md.
// The About and Reference pages are converted from markdown into native
// Portable Text blocks (paragraphs, headings, lists, quotes, code, tables,
// dividers), so every word is editable in the EmDash editor. Only raw HTML in
// the markdown (callouts, margin notes, the About figure) becomes an HTML
// block. The seed only runs at first setup; after that, edit in the admin.
//   npm run seed
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Lexer } from "marked";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = JSON.parse(readFileSync(join(root, "seed/base.json"), "utf8"));

export function markdownToPortableText(md, prefix) {
	let n = 0;
	const key = () => `${prefix}${++n}`;

	// Inline tokens → spans and link definitions
	const inline = (tokens) => {
		const spans = [];
		const markDefs = [];
		const visit = (toks, marks) => {
			for (const t of toks) {
				switch (t.type) {
					case "strong": visit(t.tokens, [...marks, "strong"]); break;
					case "em": visit(t.tokens, [...marks, "em"]); break;
					case "del": visit(t.tokens, [...marks, "strike-through"]); break;
					case "link": {
						const k = key();
						markDefs.push({ _type: "link", _key: k, href: t.href });
						visit(t.tokens, [...marks, k]);
						break;
					}
					case "codespan": spans.push({ _type: "span", _key: key(), text: t.text, marks: [...marks, "code"] }); break;
					case "br": spans.push({ _type: "span", _key: key(), text: "\n", marks }); break;
					case "escape": spans.push({ _type: "span", _key: key(), text: t.text, marks }); break;
					case "html": spans.push({ _type: "span", _key: key(), text: t.text, marks }); break;
					default:
						if (t.tokens) visit(t.tokens, marks);
						else spans.push({ _type: "span", _key: key(), text: t.text ?? t.raw, marks });
				}
			}
		};
		visit(tokens, []);
		return { spans, markDefs };
	};

	const block = (tokens, extra = {}) => {
		const { spans, markDefs } = inline(tokens);
		return { _type: "block", _key: key(), style: "normal", markDefs, children: spans, ...extra };
	};

	const convert = (tokens, ctx = {}) => {
		const out = [];
		for (const t of tokens) {
			switch (t.type) {
				case "space": break;
				case "heading": out.push(block(t.tokens, { style: `h${t.depth}` })); break;
				case "paragraph":
					if (t.tokens.length === 1 && t.tokens[0].type === "image") {
						out.push({ _type: "image", _key: key(), alt: t.tokens[0].text, asset: { url: t.tokens[0].href } });
					} else {
						out.push(block(t.tokens, ctx.quote ? { style: "blockquote" } : {}));
					}
					break;
				case "text": out.push(block(t.tokens ?? [t], ctx.list ?? {})); break;
				case "blockquote": out.push(...convert(t.tokens, { quote: true })); break;
				case "hr": out.push({ _type: "break", _key: key(), style: "line" }); break;
				case "code": out.push({ _type: "code", _key: key(), language: t.lang || undefined, code: t.text }); break;
				case "html": out.push({ _type: "htmlBlock", _key: key(), html: t.text.trim() }); break;
				case "list":
					for (const item of t.items) {
						const level = (ctx.level ?? 0) + 1;
						const listItem = t.ordered ? "number" : "bullet";
						for (const sub of item.tokens) {
							if (sub.type === "list") out.push(...convert([sub], { level }));
							else out.push(...convert([sub], { list: { listItem, level } }));
						}
					}
					break;
				case "table":
					out.push({
						_type: "table",
						_key: key(),
						hasHeaderRow: true,
						rows: [t.header, ...t.rows].map((row, i) => ({
							_type: "tableRow",
							_key: key(),
							cells: row.map((cell, c) => {
								const { spans, markDefs } = inline(cell.tokens);
								return {
									_type: "tableCell",
									_key: key(),
									content: spans,
									markDefs,
									isHeader: i === 0,
									...(t.align[c] ? { textAlign: t.align[c] } : {}),
								};
							}),
						})),
					});
					break;
				default:
					throw new Error(`build-seed: unsupported markdown token "${t.type}"`);
			}
		}
		return out;
	};

	return convert(new Lexer({ gfm: true }).lex(md));
}

const page = (id, slug, title, file) => ({
	id,
	slug,
	status: "published",
	data: {
		title,
		content: markdownToPortableText(readFileSync(join(root, "seed/content", file), "utf8"), `${id}-`),
	},
});

base.content = {
	pages: [page("about", "about", "About", "about.md"), page("reference", "reference", "Reference", "reference.md")],
	posts: [],
};

writeFileSync(join(root, "seed/seed.json"), JSON.stringify(base, null, "\t") + "\n");
console.log("Wrote seed/seed.json");
