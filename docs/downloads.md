# How downloads work

Each download button takes its link from one of two places. Mobile buttons read a fixed list
in `app/downloads.ts`. Desktop buttons ask the `/api/releases` route, which asks the downloads service
(another-releases) what to show. Both are building blocks in the [building block view](architecture/05-building-block-view.md).

## Mobile

Mobile download buttons intentionally remain unavailable until their store URLs are published in `app/downloads.ts`.

## Desktop

Desktop downloads resolve through `/api/releases`, which asks the downloads service (another-releases, on `downloads.<domain>`) for `/download/index.json`: for each platform, whether an installer exists, the newest version and the five most recent. The service reads the release bucket, which is private. The landing never reads the bucket and holds no bucket address.

Each button links to the service's short link, `https://downloads.<domain>/download/<platform>` (`windows`, `mac` or `linux`). The service redirects it to a short-lived presigned URL of the installer, with a clean file name. The route returns a link only when it is exactly that short link, so the page cannot be made to link anywhere else. It caches the answer for five minutes. A failed or malformed answer leaves that platform visibly unavailable rather than linking visitors to an invalid download.

The origin comes from the environment variable `DOWNLOADS_ORIGIN` (`https://host`, read on each request); without it, or with a value that is not an `https` origin, it is `https://downloads.another.camer.digital`. The route keeps up to five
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
- The tests in [landing.test.mjs](../test/landing.test.mjs) check that the route reads the downloads
  service only, and that no file of the site names an object storage address.

## Related

- arc42: [context and scope](architecture/03-context-and-scope.md),
  [building block view](architecture/05-building-block-view.md).
- [How the landing page is deployed](deployment.md).
