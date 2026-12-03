# How the landing page is deployed

CI builds a container image of the site and publishes it on each merge to `main`. The
[architecture](architecture/README.md) describes the parts the image holds.

## The image

Merges to `main` publish `ghcr.io/<repository owner>/another-landing` with a `sha-<commit>`
tag and `latest`. Today the owner is `skyengpro`, so the image is `ghcr.io/skyengpro/another-landing`
([publish-container.yml](../.github/workflows/publish-container.yml)). The production GitOps
deployment must pin a `sha-<commit>` tag; it must not deploy the mutable `latest` tag.

The container listens on port `8080` as a non-root user. It is built from Next.js standalone
output, so the runtime image contains only the production server and traced files.

## The workflows

| Workflow | Runs on | Does |
|---|---|---|
| [verify.yml](../.github/workflows/verify.yml) | Each pull request and each push to `main` | Runs `npm run verify`, and builds the image without pushing it |
| [publish-container.yml](../.github/workflows/publish-container.yml) | Each push to `main`, or by hand | Builds the image and pushes both tags |

## Limits and gotchas

- The [Dockerfile](../Dockerfile) installs the dependencies and builds the site in earlier
  stages. Only the `runtime` stage ships.
- Next.js telemetry is off in the build and at run time: the Dockerfile sets
  `NEXT_TELEMETRY_DISABLED=1`.

## Related

- [How downloads work](downloads.md).
- arc42: [building block view](architecture/05-building-block-view.md).
