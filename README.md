# Other Sounds

Independent music journalism across every genre. The site runs on [othersounds.ie](https://othersounds.ie/) with Astro, Tailwind CSS and EmDash. It uses a dedicated Cloudflare Worker, D1 database, R2 bucket, KV session namespace and editing rooms.

## Publish an article

1. The first owner opens [setup](https://othersounds.ie/setup) with the private code. Select **Empty site**. The structure is already installed. Leave the site title as **Other Sounds**, register your account and save a passkey on a trusted device.
2. Open [EmDash](https://othersounds.ie/_emdash/admin/) and choose **Articles → Add New**. Enter a headline, short excerpt and body. Upload a featured image with alt text. Put any photo credit in its caption.
3. Choose a byline and category. Use **Live** for concert reports. The other starting categories are News, Features, Interviews and Reviews. Save the draft, preview it and publish when ready.
4. Use **Pages** for standalone information such as About or Contact. Publish the page, then add its link to the primary navigation under **Menus**. New categories can also be added there.

The homepage features up to three illustrated articles from the seven most recent entries. The lead story is omitted from the latest grid. Until the first illustrated article is published, a branded photograph and the editable site title and tagline introduce the publication. When no articles exist, three section links fill the grid. The four images in this state are theme files outside the CMS. The seed installs the schema and navigation. The production articles and media live in EmDash, outside Git.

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
