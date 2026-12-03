# Context and scope

The landing site talks to one external system: the release bucket that holds the desktop
builds. The visitor's browser downloads the installer from that bucket directly.

```mermaid
flowchart LR
  visitor["Visitor<br/>[Person]<br/>Wants Another on a device"]
  site["Landing site<br/>[Software system: Next.js]<br/>Shows the downloads"]
  bucket["Release bucket<br/>[External system: object storage]<br/>Holds the Velopack feeds and installers"]
  stores["App stores<br/>[External system]<br/>Google Play, App Store"]
  visitor -->|Opens /en or /fr, HTTPS| site
  site -->|Reads the release feeds, HTTPS JSON| bucket
  visitor -->|Downloads the installer, HTTPS| bucket
  visitor -.->|Not linked yet| stores
```

| Boundary | What crosses it | Code |
|---|---|---|
| Visitor to site | Page requests for `/`, `/en`, `/fr` and `/api/releases` | [proxy.ts](../../proxy.ts), [app/](../../app) |
| Site to release bucket | `GET releases.<channel>.json` and `assets.<channel>.json` | [route.ts](../../app/api/releases/route.ts) |
| Visitor to release bucket | The installer file named by the asset manifest | [route.ts](../../app/api/releases/route.ts) |
| Visitor to app stores | Nothing yet: the mobile buttons have no link | [downloads.ts](../../app/downloads.ts) |

Out of scope: the app itself, its accounts and its updates. Installed apps update themselves
from `.nupkg` packages, without the landing site.
