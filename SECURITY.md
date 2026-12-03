# Security policy

## Report a vulnerability privately

Use GitHub's private vulnerability reporting: open the repository's **Security** tab and choose
**Report a vulnerability**, or go to
<https://github.com/skyengpro/another-landing/security/advisories/new>.

**Do not open a public issue, a pull request or a discussion for a vulnerability.** A public report gives everyone the
details before there is a fix.

## What to include

- What is affected: the page, the `/api/releases` route, the container image, and the commit or image tag.
- What an attacker can do, and what they need first.
- Steps to reproduce, or a proof of concept. Run the site on your own machine: `npm ci`, then `npm run dev`.
- Anything you already know about a fix.

Please test against your own local copy. Do not test against a deployment you do not own, and do not read or change other people's data.

## Scope

In scope: the code in this repository and its container image. A weakness in a third-party component we use is best reported to that project; tell us too if our configuration makes it worse.

## Supported versions

Fixes land on `main`. No older branch is maintained.
