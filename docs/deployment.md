# Deploying the landing page

Merges to `main` publish `ghcr.io/motouom/another-landing` with a `sha-<commit>` tag and
`latest`. The production GitOps deployment must pin a `sha-<commit>` tag; it must not deploy
the mutable `latest` tag.

The container listens on port `8080` as a non-root user. It is built from Next.js standalone
output, so the runtime image contains only the production server and traced files.
