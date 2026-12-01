# Another landing

The fast, bilingual download page for Another.

## Development

Use Node 22 or newer, then run:

```sh
npm ci
npm run dev
```

`npm run verify` type-checks, runs the content smoke test, and makes the production build. The site pre-renders `/en` and `/fr`; the tiny browser-only component only highlights the visitor's operating system.

## Release links

Mobile download buttons intentionally remain unavailable until their store URLs are published in `app/downloads.ts`.

Desktop downloads resolve through `/api/releases`, which reads the public Velopack feeds and their adjacent asset manifests. The route serves only user-installable artifacts (for example, an AppImage or portable archive), never the `.nupkg` packages that installed apps use for self-updates. It caches feed responses for five minutes so each visitor receives a current release without adding a storage request to every page load.

The release bucket must expose both `releases.<channel>.json` and `assets.<channel>.json`, plus the installer artifact named by the latter. A non-public or malformed manifest leaves that platform visibly unavailable rather than linking visitors to an invalid download.
