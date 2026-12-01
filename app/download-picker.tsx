'use client';

import {useEffect, useState} from 'react';
import {downloads, type Download, type Platform} from './downloads';

type DesktopPlatform = Extract<Platform, 'windows' | 'mac' | 'linux'>;
type Release = {
  platform: DesktopPlatform;
  status: 'available' | 'unavailable';
  version?: string;
  downloadUrl?: string;
  versions: string[];
};

type ReleaseResponse = {releases?: Release[]};
type DisplayDownload = Download & {release?: Release};

function platform(): Platform | undefined {
  const userAgent = navigator.userAgent.toLowerCase();
  if (userAgent.includes('android')) return 'android';
  if (/iphone|ipad/.test(userAgent)) return 'ios';
  if (userAgent.includes('win')) return 'windows';
  if (userAgent.includes('mac')) return 'mac';
  if (userAgent.includes('linux')) return 'linux';
  return undefined;
}

function DownloadCard({download, recommended, labels, loading}: {
  download: DisplayDownload;
  recommended: boolean;
  loading: boolean;
  labels: {checking: string; comingSoon: string; unavailable: string; yourDevice: string; versions: string};
}) {
  const desktop = download.group === 'desktop';
  const release = download.release;
  const href = release?.status === 'available' ? release.downloadUrl : download.href;
  const detail = release?.version ? `${download.detail} · ${labels.versions} ${release.version}` : download.detail;
  const availability = loading && desktop ? labels.checking : release?.status === 'unavailable' ? labels.unavailable : labels.comingSoon;
  const content = <><span>{download.name}</span><small>{detail}</small>{recommended && <em>{labels.yourDevice}</em>}</>;
  const className = `download-card${recommended ? ' recommended' : ''}`;

  return <div className="download-item">
    {href ? <a className={className} href={href} aria-label={`${download.name}: ${detail}`}>{content}</a> : <div className={className} aria-disabled="true">{content}<strong>{availability}</strong></div>}
    {release && release.versions.length > 1 && <details className="release-history">
      <summary>{labels.versions}</summary>
      <span>{release.versions.join(' · ')}</span>
    </details>}
  </div>;
}

export default function DownloadPicker({locale, labels}: {locale: 'en' | 'fr'; labels: {mobile: string; desktop: string; note: string}}) {
  const [match, setMatch] = useState<Platform>();
  const [releases, setReleases] = useState<Record<DesktopPlatform, Release>>({} as Record<DesktopPlatform, Release>);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMatch(platform());
    let active = true;
    fetch('/api/releases').then(async response => {
      if (!response.ok) throw new Error('Release lookup failed');
      return response.json() as Promise<ReleaseResponse>;
    }).then(data => {
      if (!active) return;
      setReleases(Object.fromEntries((data.releases ?? []).map(release => [release.platform, release])) as Record<DesktopPlatform, Release>);
    }).catch(() => undefined).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const local = locale === 'fr'
    ? {checking: 'Recherche de la dernière version…', comingSoon: 'Bientôt disponible', unavailable: 'Temporairement indisponible', yourDevice: 'Votre appareil', versions: 'Versions récentes'}
    : {checking: 'Checking latest release…', comingSoon: 'Coming soon', unavailable: 'Temporarily unavailable', yourDevice: 'Your device', versions: 'Recent versions'};
  const displayDownloads: DisplayDownload[] = downloads.map(download => ({
    ...download,
    release: download.group === 'desktop' ? releases[download.platform as DesktopPlatform] : undefined,
  }));

  return <div><div className="groups">{(['mobile', 'desktop'] as const).map(group => <div className="group" key={group}>
    <h3>{labels[group]}</h3>
    {displayDownloads.filter(download => download.group === group).map(download => <DownloadCard key={download.platform} download={download} recommended={match === download.platform} labels={local} loading={loading}/>) }
  </div>)}</div><p className="note" role="status">{labels.note}</p></div>;
}
