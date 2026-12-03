# How downloads work

Each download button takes its link from one of two places. Mobile buttons read a fixed list
in `app/downloads.ts`. Desktop buttons ask the `/api/releases` route, which reads the release
feeds. Both are building blocks in the [building block view](architecture/05-building-block-view.md).

## Mobile

Mobile download buttons intentionally remain unavailable until their store URLs are published in `app/downloads.ts`.

## Desktop

Desktop downloads resolve through `/api/releases`, which reads the public Velopack feeds and their adjacent asset manifests. The route serves only user-installable artifacts (for example, an AppImage or portable archive), never the `.nupkg` packages that installed apps use for self-updates. It caches feed responses for five minutes so each visitor receives a current release without adding a storage request to every page load.

The release bucket must expose both `releases.<channel>.json` and `assets.<channel>.json`, plus the installer artifact named by the latter. A non-public or malformed manifest leaves that platform visibly unavailable rather than linking visitors to an invalid download.

The route reads one channel per platform: `windows`, `osx` and `linux`. It keeps up to five
recent full versions, and the newest one labels the button
([route.ts](../app/api/releases/route.ts)).

## The visitor's device

The browser component reads the user agent and marks the matching button "Your device"
([download-picker.tsx](../app/download-picker.tsx)).

## Limits and gotchas

- A button without a link says "Coming soon". A desktop button whose feed failed says
  "Temporarily unavailable".
- The line "macOS & Linux available now" in the hero is fixed text in
  [page.tsx](../app/%5Blocale%5D/page.tsx). It does not follow the release feeds.
- The tests in [landing.test.mjs](../test/landing.test.mjs) check that the route never links
  an update package.

## Related

- arc42: [context and scope](architecture/03-context-and-scope.md),
  [building block view](architecture/05-building-block-view.md).
- [How the landing page is deployed](deployment.md).
