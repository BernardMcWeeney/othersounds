import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { cloudflareEmail } from "@emdash-cms/cloudflare/plugins";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";
import { Features } from "lightningcss";

export default defineConfig({
	output: "server",
	redirects: {
		"/about": "/pages/about",
		"/artists/Wet%20Leg": "/artists/wet-leg",
		"/playlists/the-cure-the-hits": "/posts/the-cure-the-hits",
		"/reviews/newdad-altar": "/posts/newdad-altar",
		"/reviews/the-cure-songs-of-a-lost-world": "/posts/the-cure-songs-of-a-lost-world",
		"/reviews/Mangetout-wetleg": "/posts/mangetout-wetleg",
		"/reviews/People-Watching-sam-fender": "/posts/people-watching-sam-fender",
		"/reviews/the-cure-disintegration": "/posts/the-cure-disintegration",
	},
	cache: { provider: cacheCloudflare() },
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
	},
	integrations: [
		react(),
		emdash({
			toolbar: "client",
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [
				cloudflareEmail({
					from: { email: "cms@notify.bernardontheaux.com", name: "Other Sounds" },
					replyTo: "hello@bernardontheaux.com",
				}),
			],
		}),
	],
	devToolbar: { enabled: false },
});
