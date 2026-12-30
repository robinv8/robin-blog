# Robin Ren

[robinren.me](https://robinren.me) runs on Cloudflare Workers with Next.js and OpenNext. It reads published posts, albums, and pages from Notion.

## Development

Use Node.js 24 and the pnpm version pinned in `package.json`. Set `NOTION_PAGE_ID` in an ignored `.env.local` file before building. For local Worker previews, set the same value in `.dev.vars`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Release

```sh
pnpm lint
pnpm preview:worker
```

Check the homepage clock, photo viewer, project links, article navigation, feeds, and redirects. Stop the preview, then publish with an authenticated Wrangler session.

```sh
pnpm deploy:worker
```

The release builds the app, strips local dotenv values from the Worker, populates the private R2 incremental cache, and deploys the Worker configured in `wrangler.jsonc`. The production Worker has a separate `NOTION_PAGE_ID` secret. Keep it aligned with the build environment. Do not upload a complete local dotenv file.

Check [the site](https://robinren.me), [RSS](https://robinren.me/feed), and [the sitemap](https://robinren.me/sitemap.xml) after publishing. The `www` host redirects to the same path on the apex domain. Pushing to `main` does not publish the site.

## Rollback

Restore a previous tested Worker version with its R2 cache. To fall back to the pre-migration site, verify the previous Vercel deployment and domain bindings first, then detach just the two Worker routes listed in `wrangler.jsonc`. The proxied DNS records still point to the previous origin.
