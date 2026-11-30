This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Commands

```bash
npm run dev              # Start the Astro dev server
npx emdash types         # Regenerate TypeScript types from a running site
npm run typecheck        # Check Astro and TypeScript files
npm run deploy           # Build and deploy to Cloudflare Workers
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | Schema definition + demo content (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Base.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## Other Sounds

Other Sounds is an editorial music site built from the EmDash Cloudflare blog template. Deploy with `npm run deploy` to the `othersounds` Worker. Wrangler uses the `DB` and `MEDIA` bindings for D1 and R2, and Astro provisions Workers KV sessions. Keep the upstream worker entry point and live content loader compatible with the installed EmDash version.

| Path | Content |
| ---- | ------- |
| `/` | The Homepage entry, featured review, On Rotation picks, latest reviews, and artists |
| `/reviews`, `/gigs`, `/deep-dives`, `/playlists`, `/notes` | Story sections backed by the `category` taxonomy |
| `/archive`, `/posts/[slug]` | Story archive and detail pages |
| `/artists`, `/artists/[slug]` | Artist profiles and stories grouped by artist tag |
| `/search`, `/rss.xml` | Search and the story feed |

## Schema and upgrades

The seed defines `posts`, `pages`, `homepage`, `rotation`, `artists`, and `songs`. Stories retain the `posts` collection and route so the EmDash templates and stored references continue to work. The homepage uses the `home` entry and its featured story reference. Rotation picks can reference a story or use a listening URL. The `primary` menu supplies site navigation.

Keep public content server-rendered and use EmDash query and UI APIs. Spread each entry’s `edit` attributes onto the elements that render its editable fields. Keep design overrides in `src/styles/theme.css` and the relevant Astro pages and components. Register generated collection and Worker types through `emdash-env.d.ts` and `worker-configuration.d.ts`.

Update matching versions of `emdash` and `@emdash-cms/cloudflare` together. Use the [EmDash updater](https://docs.emdashcms.com/deployment/updating/) to review package and migration changes. For a deployed site's schema, apply changes through EmDash and mirror them in the seed for fresh installs. See [schema evolution](https://docs.emdashcms.com/deployment/schema-evolution/).
