import {NextResponse} from 'next/server';

const baseUrl = 'https://another-prod-velopack.nbg1.your-objectstorage.com/desktop';
const platforms = {
  windows: {assetFeed: 'assets.windows.json', extensions: ['.exe', '.msi', '.zip']},
  mac: {assetFeed: 'assets.osx.json', extensions: ['.pkg', '.dmg', '.zip']},
  linux: {assetFeed: 'assets.linux.json', extensions: ['.appimage']},
} as const;

type Platform = keyof typeof platforms;
type FeedAsset = {FileName?: unknown; Type?: unknown; Version?: unknown};
type AssetFile = {RelativeFileName?: unknown; Type?: unknown};

function isFileName(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9._-]+$/.test(value);
}

function compareVersions(left: string, right: string) {
  const numbers = (value: string) => value.split(/[.-]/).map(part => Number.parseInt(part, 10) || 0);
  const a = numbers(left);
  const b = numbers(right);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    if ((a[index] ?? 0) !== (b[index] ?? 0)) return (b[index] ?? 0) - (a[index] ?? 0);
  }
  return right.localeCompare(left);
}

async function json(url: string) {
  const response = await fetch(url, {next: {revalidate: 300}});
  if (!response.ok) throw new Error(`Release manifest returned ${response.status}`);
  return response.json() as Promise<unknown>;
}

async function releaseFor(platform: Platform) {
  const {assetFeed, extensions} = platforms[platform];
  const [releaseResult, assetsResult] = await Promise.allSettled([
    json(`${baseUrl}/releases.${platform === 'mac' ? 'osx' : platform}.json`),
    json(`${baseUrl}/${platforms[platform].assetFeed}`),
  ]);

  if (releaseResult.status !== 'fulfilled' || assetsResult.status !== 'fulfilled') {
    return {platform, status: 'unavailable' as const, versions: [] as string[]};
  }

  const feed = releaseResult.value as {Assets?: unknown};
  const feedAssets = Array.isArray(feed.Assets) ? feed.Assets as FeedAsset[] : [];
  const versions = [...new Set(feedAssets
    .filter(asset => asset.Type === 'Full' && typeof asset.Version === 'string')
    .map(asset => asset.Version as string))]
    .sort(compareVersions)
    .slice(0, 5);
  const assets = Array.isArray(assetsResult.value) ? assetsResult.value as AssetFile[] : [];
  const installerFile = assets.flatMap(asset => {
    const relativeFileName = asset.RelativeFileName;
    if (asset.Type !== 'Portable' || !isFileName(relativeFileName)) return [];
    return extensions.some(extension => relativeFileName.toLowerCase().endsWith(extension)) ? [relativeFileName] : [];
  })[0];

  if (!installerFile) {
    return {platform, status: 'unavailable' as const, versions};
  }

  return {
    platform,
    status: 'available' as const,
    version: versions[0],
    downloadUrl: `${baseUrl}/${encodeURIComponent(installerFile)}`,
    versions,
  };
}

export async function GET() {
  const releases = await Promise.all((Object.keys(platforms) as Platform[]).map(releaseFor));
  return NextResponse.json({releases}, {
    headers: {'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600'},
  });
}
