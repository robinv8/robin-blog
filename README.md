# Robin Ren

[robinren.me](https://robinren.me) runs on Cloudflare Workers with Next.js and OpenNext. It reads published posts, albums, and pages from Notion.

## Development

Use Node.js 24 and the pnpm version pinned in `package.json`. Set `NOTION_PAGE_ID` in an ignored `.env.local` file before building. For local Worker previews, set the same value in `.dev.vars`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Share cards

`pnpm dev` and `pnpm build` run `pnpm build:og` before Next.js starts. The generator reads published Notion entries, uses the site's illustrations and bundled build-time fonts, and writes 1200 × 630 JPEGs in `public/og/` plus a URL map in `lib/generated/og.json`. Both outputs are ignored by Git. Run a new build after a Notion publication or title change. Until the next build, a newly discovered path uses the homepage card.

For a custom cover, use an absolute URL for an image in `public/posts/` as the Notion cover. An unavailable or unsupported image falls back to a title card. The generator only reads local assets and approved HTTPS image hosts. No signed URLs are used in the share tags.

Run `node scripts/verify-og.mjs --local` after building or `node scripts/verify-og.mjs --live` against production. The checks cover all sitemap pages and search, with matching Open Graph and X tags and a distinct, decodable JPEG per URL.

## Release

`wrangler.jsonc` binds `robinren.me` and `www.robinren.me` directly to the Worker as custom domains.

Cloudflare Workers Builds watches `robinv8/robin-blog` on `main` for the `robinren-me` Worker. Preview builds are disabled. The project root is `/`. Use `pnpm run ci:build` as the build command and `pnpm run ci:deploy` as the deploy command. Store `NOTION_PAGE_ID` as an encrypted build variable matching the Worker's runtime secret.

The build runs ESLint, packages the Worker, and checks five prerendered pages, RSS, and the sitemap before publishing. After deployment the same checks run against [robinren.me](https://robinren.me) and require the new Next.js build ID on each HTML page. A failed post-deploy check flags the release for investigation without automatically rolling back.

If a push produces no build, check that the Cloudflare Workers and Pages GitHub App still has access to `robinv8/robin-blog`. Public repositories can appear in Cloudflare's repository picker even when the app cannot receive their push events.

### Manual release

```sh
pnpm lint
pnpm preview:worker
```

Check the homepage clock, photo viewer, project links, article navigation, feeds, and redirects. Stop the preview, then publish with an authenticated Wrangler session.

```sh
pnpm deploy:worker
```

The release builds the app, strips local dotenv values from the Worker, populates the private R2 incremental cache, and deploys the Worker configured in `wrangler.jsonc`. The production Worker has a separate `NOTION_PAGE_ID` secret. Keep it aligned with the build environment. Do not upload a complete local dotenv file.

Run `node scripts/verify-release.mjs` after publishing. Check [RSS](https://robinren.me/feed) and [the sitemap](https://robinren.me/sitemap.xml). The `www` host redirects to the same path on the apex domain.

## Rollback

Restore the last tested version of `robinren-me` in Cloudflare and verify both hosts, RSS and the sitemap. Keep the custom domains and R2 cache binding in place. Revert or fix the change on `main` so the next automatic deployment includes the correction.
