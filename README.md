# Other Sounds

Independent music journalism across every genre. The site runs on [othersounds.ie](https://othersounds.ie/) with Astro, Tailwind CSS and EmDash. It uses a dedicated Cloudflare Worker, D1 database, R2 bucket, KV session namespace and editing rooms.

## Publish an article

1. The first owner opens [setup](https://othersounds.ie/setup) with the private code. Select **Empty site**. The structure is already installed. Leave the site title as **Other Sounds**, register your account and save a passkey on a trusted device.
2. Open [EmDash](https://othersounds.ie/_emdash/admin/) and choose **Articles → Add New**. Enter a headline, short excerpt and body. Upload a featured image with alt text. Put any photo credit in its caption.
3. Choose a byline and category. Use **Live** for concert reports. The other starting categories are News, Features, Interviews and Reviews. Save the draft, preview it and publish when ready.
4. Use **Pages** for standalone information. Publish the page, then add its link to the primary navigation under **Menus**. New categories can also be added there.

## Edit the homepage and publication details

- In [Menus](https://othersounds.ie/_emdash/admin/menus), open **Homepage features** (menu name `featured`). Add up to three published **Articles** with featured images as top-level items. Drag to reorder the slides. Remove a menu item to let a recent illustrated article take its place. The first story supplies the homepage image for social sharing.
- With two or more slides, the homepage advances every seven seconds. Readers can use the thumbnails, arrows, pause button or swipe. Autoplay pauses when the story is hovered, focused, offscreen or in a background tab. It starts paused when the reader prefers reduced motion.
- **Record reviews** shows up to four other articles in Reviews with **Review artwork**. When fewer than two are available, recent reviews stay in **Latest articles**. Latest only appears when there are stories left after the other sections have been filled.
- Edit [On rotation](https://othersounds.ie/_emdash/admin/menus/rotation) and [Gig guide](https://othersounds.ie/_emdash/admin/menus/gig-guide) in **Menus**. Use top-level custom links with HTTPS addresses. For tracks by Irish artists, label each link `Artist — Track`. For venue calendars use `City — Venue`. Drag to reorder the links. Clearing a menu hides its section.
- **From the archive** selects an illustrated article at least a year old, starting with the oldest. **Playlist pick** uses the first Spotify playlist link in a recent article in Features. Link text in the body to a public `https://open.spotify.com/playlist/…` address, then publish. The Spotify player only loads when a reader clicks **Load player**.
- A story appears in one homepage section at a time. Pinned articles take priority. With very few illustrated articles, the slider can use a playlist or archive story to fill an empty spot.
- Edit [Pages](https://othersounds.ie/_emdash/admin/content/pages) → **About** and keep the slug `about`. The public address is [othersounds.ie/about](https://othersounds.ie/about). The theme supplies introductory copy when no About page is published. The old-style address `/pages/about` redirects to `/about`.
- In [Settings → Social Links](https://othersounds.ie/_emdash/admin/settings/social), set **Instagram** and **Twitter** (X). Use usernames with or without `@`, or paste profile URLs. Save an empty field to hide that link on the About page and in the footer.

The seed installs the schema, default settings and menus. Production articles, pages, menu choices and media live in EmDash, outside Git. Only apply the whole seed to a fresh site as it replaces menu items even in skip mode.

The archive is at `/posts`, category pages at `/category/{slug}` and the feed at `/rss.xml`. Search covers articles and pages. Saved articles are stored in the reader’s browser.

## Album reviews

Create an **Article**, select **Reviews** and enter the full title and copy. A short headline such as “NewDad — Altar” fits the cards and homepage slides. Use a landscape photo for **Featured image** and the square sleeve for **Review artwork**. Enter the **Review score out of 10** if the piece is rated. Label, release date, listening notes and standout tracks can be edited directly in the body. Stories without artwork or a score keep the usual article layout.

The original URLs under `/posts/` are unchanged. `/reviews` redirects to the Reviews section. The archived playlist is in Features. The sample article “Dublin after dark” is under Live and can be edited or unpublished from Articles.

## Local development

Use Node.js 24 and npm. From the project root run

```sh
npm ci
npx emdash secrets generate --write .env
npm run dev
```

Open the URL printed by Astro, then visit `/_emdash/admin/` on localhost. EmDash generates the local schema and types. For a fresh local simulator, the five categories can be loaded by applying `seed/seed.json` with the EmDash CLI while the server is stopped. Select the local content SQLite database under `.cloudflare/state/v3/d1`.

```sh
npx emdash seed seed/seed.json --validate
npx emdash seed seed/seed.json --database /path/to/local-content.sqlite --on-conflict=skip
npm test
npm run typecheck
npm run build
npx cf deploy --prebuilt --dry-run
npm run preview
```

Use `npx astro dev stop` before previewing and `npx astro preview stop` when done. The production-style setup screen requires a private random `OTHERSOUNDS_SETUP_KEY` in the local environment. Keep local secrets outside Git.

## Deployment

The project uses the Cloudflare CLI and `cloudflare.config.ts` to target the **othersounds-v2** Worker. The production hostname is `othersounds.ie`. Every push to `main` on [GitHub](https://github.com/BernardMcWeeney/othersounds) starts Cloudflare Workers Builds. The production trigger runs `npm run build` then `npx cf deploy --prebuilt`. Other branches do not publish.

For a manual update to the Worker, verify the Cloudflare account and target, then run `npm run deploy` with a signed-in Cloudflare CLI. Keep the two runtime secrets configured on the Worker.

- `EMDASH_ENCRYPTION_KEY` protects private settings. Keep a secure backup before changing infrastructure.
- `OTHERSOUNDS_SETUP_KEY` gates first registration through a short-lived, signed, HTTP-only cookie. Setup closes after the first administrator registers.

The production configuration disables the workers.dev address. Before moving a site with a registered account to a different hostname, arrange recovery or register a passkey for the destination using the [EmDash domain migration guide](https://docs.emdashcms.com/guides/change-domain/). Passkeys are tied to the hostname.

## Credits

The site uses the MIT-licensed EmDash template and locally served Anton and Inter fonts. The introductory photography is from Unsplash under the [Unsplash licence](https://unsplash.com/license). Source images are [stage](https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f), [reviews](https://images.unsplash.com/photo-1496293455970-f8581aae0e3b), [live](https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b) and [interviews](https://images.unsplash.com/photo-1516280440614-37939bbacd81).
