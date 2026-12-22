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
| `seed/seed.json`         | Empty editorial schema, categories and navigation |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Site.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Use these EmDash skills when installed for the relevant task:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

See [the documentation server guide](https://docs.emdashcms.com/docs-mcp) for setup.

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## Other Sounds

Other Sounds runs on the `othersounds-v2` Worker at `othersounds.ie`. Use `cloudflare.config.ts` for deploying this project. The build uses the Cloudflare CLI, the `DB` D1 binding, `MEDIA` R2, `SESSION` KV, an Images binding and EmDash editing rooms. Setup uses private Worker secrets.

The seed declares Articles (`posts`) with optional review artwork, short headline and rating, Pages (`pages`), a category taxonomy and the primary menu. Keep the seed free of example posts, demo accounts and media imports. Never commit generated secrets or local simulator state. Mirror changes to the editorial schema in both EmDash and the starter seed.

Use `src/styles/theme.css` for global styles. The homepage, archive and content pages are server-rendered. Register generated EmDash types in `emdash-env.d.ts` and use the generated Cloudflare types under `.cloudflare/types`. Update `emdash` and `@emdash-cms/cloudflare` together. See [the upgrade guide](https://docs.emdashcms.com/deployment/updating/) before a schema migration.
