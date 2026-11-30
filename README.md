# Other Sounds

An independent music journal. Music beyond the mainstream.

## Run locally

Use Node.js 22.23.4 or later.

```sh
npm ci
npm run dev
```

Open [the site](http://127.0.0.1:4321/) and [EmDash admin](http://127.0.0.1:4321/_emdash/admin). On a fresh database, finish the setup wizard and include the bundled content. For local development, the [EmDash development sign-in](http://127.0.0.1:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin) can load the seed and open the admin in one step.

## Edit the site

Sign in to EmDash, return to the public page, and turn on **Edit mode** in the floating toolbar. Click a highlighted field to edit it, then publish when ready. The CMS also provides a full editor for each entry.

- **Homepage** controls the tagline, featured review, and section headings. The feature uses the review’s cover art unless an editor supplies an override.
- **On Rotation** controls the homepage listening picks. Each can link to a story or a listening URL. Position sets the display order.
- **Stories** covers Reviews, Gigs, Deep Dives, Playlists, and Notes. Assign a section when publishing to include the story in its corresponding feed.
- **Artists** and **Songs** contain the original artist profiles and track information. Assign the matching artist tag to stories to surface them on the artist’s profile.
- **Menus** controls the masthead and footer links.

The initial seed was migrated from the Bernard On The Aux editorial database. It includes five reviews, a playlist, five artist profiles, a song, two record labels, and the original About page. EmDash copies the original artwork into the Media Library during setup. The private **Migrated media** draft keeps the three original images that did not belong to a story or artist.

## Deploy to Cloudflare Workers

The Worker is `othersounds` in the Greenberry Cloudflare account. Wrangler provisions the named D1 database (`DB`) and R2 bucket (`MEDIA`) on first deploy. The Astro adapter configures Workers KV for sessions and the Images binding. The EmDash Worker entry point runs scheduled publishing and maintenance.

```sh
npx wrangler whoami
npm run typecheck
npm run deploy
```

On a fresh deployment, open `/_emdash/admin` on the hostname you intend to use for editing. Complete setup, include the bundled content, and register your passkey. Passkeys are tied to the hostname. Follow [EmDash’s domain migration guide](https://docs.emdashcms.com/guides/change-domain/) if the editing hostname changes later.

## Transactional email

EmDash uses its built-in Cloudflare Email Sending provider with the Worker’s `EMAIL` binding. The sender is `Other Sounds <cms@notify.bernardontheaux.com>`, and replies go to `hello@bernardontheaux.com`. Manage the sender subdomain in Cloudflare Email Sending and check the provider or send a test from **Settings → Email** in EmDash. [Cloudflare Email Sending setup](https://developers.cloudflare.com/email-service/get-started/send-emails/).

## Maintain and update

- `astro.config.mjs`, `src/worker.ts`, and `src/live.config.ts` use the standard EmDash Cloudflare integration, Worker entry point, and live content loader. Site-specific design lives in the Astro pages, layouts, components, and `src/styles/theme.css`.
- `seed/seed.json` initializes a fresh site. After setup, use EmDash admin for editorial changes and its schema tools for [changes to deployed collections and fields](https://docs.emdashcms.com/deployment/schema-evolution/). Keep the seed in sync so fresh environments start with the current schema.
- Start an upgrade with `npx upgrade-emdash@latest --dry-run`. Upgrade `emdash` and `@emdash-cms/cloudflare` together. Review the generated upgrade instructions and back up D1 before deploying an upgrade with migrations. [EmDash upgrade guide](https://docs.emdashcms.com/deployment/updating/).
