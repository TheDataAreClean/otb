import { defineMiddleware } from "astro:middleware";
import { secure } from "./utils/headers.ts";

// Security headers on every response from the Worker (site standard S1).
export const onRequest = defineMiddleware(async (_context, next) => secure(await next()));
