import { defineMiddleware } from "astro:middleware";

// These are Astro route patterns, not arbitrary URL prefixes. Include related
// collections and navigation so a publish also refreshes lists and linked pages.
const publicRoutes = new Set([
  "/", "/[section]", "/archive",
  "/artists", "/artists/[slug]", "/category/[slug]",
  "/pages/[slug]", "/posts", "/posts/[slug]",
  "/tag/[slug]",
]);
const contentTags = [
  "artists", "homepage", "pages",
  "posts", "rotation", "songs",
  "emdash:settings", "emdash:menu:primary", "emdash:taxonomy:category",
  "emdash:taxonomy:tag", "emdash:taxonomy:label", "emdash:widget-area:sidebar",
  "emdash:widget-area:footer",
];

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const { cache, url, request, locals } = context;
  if (!cache?.enabled || response.status === 101) return response;

  // Leave EmDash's own media handling and its file-specific purge tags intact.
  if (url.pathname === "/_image" || url.pathname.startsWith("/_emdash/api/media/file/")) return response;
  const type = response.headers.get("Content-Type") ?? "";
  const page = publicRoutes.has(context.routePattern) && type.startsWith("text/html");
  const feed = /^\/(?:rss|sitemap(?:-[\w-]+)?)\.xml$/.test(url.pathname)
    && /^(?:application\/(?:rss\+)?xml|text\/xml)/i.test(type);
  // Decide after the layout has applied its hints. Any cache.set() can
  // re-enable a response that was opted out earlier in the request.
  if (
    (!page && !feed) || request.method !== "GET" || response.status !== 200 ||
    /^\/(?:_|api(?:\/|$)|(?:contact|search)(?:\/|$))/i.test(url.pathname) ||
    url.search || locals.user || request.headers.has("Authorization") ||
    request.headers.has("Cookie") || response.headers.has("Set-Cookie") ||
    /private|no-store/i.test(response.headers.get("Cache-Control") ?? "")
  ) {
    cache.set(false);
    // Also block heuristic caching when a response has no freshness headers.
    // Redirects can have immutable headers, so copy those before setting policy.
    const result = response.status >= 300 && response.status < 400
      ? new Response(response.body, response)
      : response;
    result.headers.set("Cache-Control", "private, no-store");
    result.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
    return result;
  }

  // EmDash purges these tags on live edits. Bound stale time if a purge fails.
  cache.set({ maxAge: 300, tags: contentTags });
  response.headers.set("Cache-Control", "no-cache");
  // Workers Cache shares URL paths between hostnames by default.
  response.headers.append("Vary", "Host, Cookie");
  return response;
});
