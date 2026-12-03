# Introduction and goals

The landing page is where a visitor gets Another. It shows one download per platform, in
English or French, and points to the newest desktop build. It is a small Next.js site with
one server route.

## Quality goals

| Priority | Goal | How the site meets it |
|---|---|---|
| 1 | No broken download link | A platform whose release feed is missing or malformed shows as unavailable, never as a dead link ([downloads](../downloads.md)) |
| 2 | Fast | The pages are pre-rendered, and the release lookup is cached for five minutes ([route.ts](../../app/api/releases/route.ts)) |
| 3 | Bilingual | `/en` and `/fr`; the root path picks one from the browser's language ([proxy.ts](../../proxy.ts)) |
| 4 | Accessible | A button without a link is marked `aria-disabled`, and a test checks it ([landing.test.mjs](../../test/landing.test.mjs)) |

## Stakeholders

| Who | Wants |
|---|---|
| Visitors | The right download for their device, in their language |
| Release engineering | To publish a build and see the page link it, with no change to the site |
| Operators | One small container image, pinned by tag |
