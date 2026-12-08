import type { APIRoute } from "astro";

export const prerender = false;

// The old Atom feed lived here; keep existing subscribers working.
export const GET: APIRoute = ({ redirect }) => redirect("/rss.xml", 301);
