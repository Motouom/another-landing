import {NextResponse} from 'next/server';

// Read per request, so the origin below can be set when the container starts.
export const dynamic = 'force-dynamic';

// The downloads service (another-releases): short links, presigned redirects and the signed update feeds. The landing never
// reads the release bucket and never holds a bucket address; it asks this service for what to show and links to it.
const defaultOrigin = 'https://downloads.another.camer.digital';
const platforms = ['windows', 'mac', 'linux'] as const;

type Platform = (typeof platforms)[number];
type Release = {platform: Platform; status: 'available' | 'unavailable'; version?: string; downloadUrl?: string; versions: string[]};

// The origin is `https://host[:port]` and nothing else: the links this route returns start with it, and a bad value falls
// back to the default rather than to a link the visitor could be sent to.
function origin(): string {
  const value = process.env.DOWNLOADS_ORIGIN?.trim();
  if (!value) return defaultOrigin;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin === value.replace(/\/$/, '') ? url.origin : defaultOrigin;
  } catch {
    return defaultOrigin;
  }
}

function unavailable(platform: Platform): Release {
  return {platform, status: 'unavailable', versions: []};
}

function releaseFor(platform: Platform, entries: unknown[], base: string): Release {
  const entry = entries.find((item): item is Record<string, unknown> => typeof item === 'object' && item !== null && (item as {platform?: unknown}).platform === platform);
  if (!entry || entry.status !== 'available') return unavailable(platform);
  const link = `${base}/download/${platform}`;
  if (entry.url !== link || typeof entry.version !== 'string') return unavailable(platform);
  const versions = Array.isArray(entry.versions) ? entry.versions.filter((version): version is string => typeof version === 'string').slice(0, 5) : [];
  return {platform, status: 'available', version: entry.version, downloadUrl: link, versions};
}

async function index(base: string): Promise<unknown[]> {
  const response = await fetch(`${base}/download/index.json`, {next: {revalidate: 300}});
  if (!response.ok) throw new Error(`The downloads service returned ${response.status}`);
  const body = await response.json() as {platforms?: unknown};
  return Array.isArray(body.platforms) ? body.platforms : [];
}

export async function GET() {
  const base = origin();
  const entries = await index(base).catch(() => [] as unknown[]);
  const releases = platforms.map(platform => releaseFor(platform, entries, base));
  return NextResponse.json({releases}, {
    headers: {'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600'},
  });
}
