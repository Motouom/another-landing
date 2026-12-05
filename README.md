# Another landing

The fast, bilingual download page for Another. It shows the app's download for each
platform, in English and French.

## Install

Use Node 22 or newer, then run:

```sh
npm ci
```

## Use it

```sh
npm run dev
```

`npm run verify` type-checks, runs the content smoke test, and makes the production build. The site pre-renders `/en` and `/fr`. One small browser component
highlights the visitor's operating system. It also asks `/api/releases`, which asks the downloads service, for the newest desktop installers.

## How it works

- [Architecture](docs/architecture/README.md): the goals, the context, the building blocks and
  the glossary (arc42).
- [Downloads](docs/downloads.md): how each download button gets its link.
- [Deployment](docs/deployment.md): how a merge to `main` becomes a container image.

## Contributing, security and licence

- [`CONTRIBUTING.md`](CONTRIBUTING.md): how to build, test and open a pull request. A pull
  request against `main` runs `npm run verify` and a container build in CI
  ([verify.yml](.github/workflows/verify.yml)).
- [`SECURITY.md`](SECURITY.md): how to report a vulnerability privately.

Licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or
[MIT license](LICENSE-MIT) at your option.
