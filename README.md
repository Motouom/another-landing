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

Download buttons intentionally remain unavailable until the release tickets provide verified URLs. Update the central download list in `app/download-picker.tsx` only with a current release URL.
