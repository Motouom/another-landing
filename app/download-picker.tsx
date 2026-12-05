'use client';

import {useEffect, useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {downloads, type Download, type Platform} from './downloads';

type DesktopPlatform = Extract<Platform, 'windows' | 'mac' | 'linux'>;
type Release = {platform: DesktopPlatform; status: 'available' | 'unavailable' | 'error'; version?: string; downloadUrl?: string; versions: string[]};
type ReleaseResponse = {releases?: Release[]};
type DisplayDownload = Download & {release?: Release};
function platform(): Platform | undefined { const agent = navigator.userAgent.toLowerCase(); if (agent.includes('android')) return 'android'; if (/iphone|ipad/.test(agent)) return 'ios'; if (agent.includes('win')) return 'windows'; if (agent.includes('mac')) return 'mac'; if (agent.includes('linux')) return 'linux'; }

function DownloadCard({download, recommended, labels, loading}: {download: DisplayDownload; recommended: boolean; loading: boolean; labels: {checking: string; comingSoon: string; unavailable: string; yourDevice: string; versions: string}}) {
  const release = download.release; const href = release?.status === 'available' ? release.downloadUrl : download.href;
  const detail = release?.version ? `${download.detail} · ${labels.versions} ${release.version}` : download.detail;
  const availability = loading && download.group === 'desktop' ? labels.checking : release?.status === 'error' ? labels.unavailable : labels.comingSoon;
  const classes = `relative block min-h-[104px] rounded-2xl border p-[17px_48px_18px_18px] text-[#eff5ec] no-underline transition duration-200 hover:-translate-y-0.5 ${recommended ? 'border-[#88c986] bg-[#345a36] hover:bg-[#3e6a40]' : 'border-[#344334] bg-[#192219] hover:bg-[#243023]'}`;
  const content = <><span className="block font-extrabold">{download.name}</span><small className="mt-[5px] block text-[.82rem] text-[#aebdad]">{detail}</small>{recommended && <em className="absolute right-[13px] top-[14px] rounded-full bg-[#c4f192] px-[7px] py-1 text-[.62rem] font-extrabold not-italic text-[#1d441c]">{labels.yourDevice}</em>}</>;
  return <div className="grid gap-[7px]">{href ? <a className={classes} href={href} aria-label={`${download.name}: ${detail}`}>{content}</a> : <div className={classes} aria-disabled="true">{content}<strong className="mt-2.5 block text-[.75rem] text-[#aebdad]">{availability}</strong></div>}{release && release.versions.length > 1 && <details className="px-[9px] text-[.76rem] text-[#b7c9b4]"><summary className="w-fit cursor-pointer font-bold">{labels.versions}</summary><span className="mt-[7px] block leading-[1.45]">{release.versions.join(' · ')}</span></details>}</div>;
}

export default function DownloadPicker({locale, labels}: {locale: 'en' | 'fr'; labels: {mobile: string; desktop: string; note: string}}) {
  const [match, setMatch] = useState<Platform>();
  const {data, isPending, isError} = useQuery({queryKey: ['desktop-releases'], queryFn: async (): Promise<ReleaseResponse> => { const response = await fetch('/api/releases'); if (!response.ok) throw new Error('Release lookup failed'); return response.json() as Promise<ReleaseResponse>; }});
  const releases = Object.fromEntries((data?.releases ?? []).map(release => [release.platform, release])) as Record<DesktopPlatform, Release>;
  useEffect(() => { setMatch(platform()); }, []);
  const local = locale === 'fr' ? {checking: 'Recherche de la dernière version…', comingSoon: 'Bientôt disponible', unavailable: 'Temporairement indisponible', yourDevice: 'Votre appareil', versions: 'Versions récentes'} : {checking: 'Checking latest release…', comingSoon: 'Coming soon', unavailable: 'Temporarily unavailable', yourDevice: 'Your device', versions: 'Recent versions'};
  const display = downloads.map(download => ({...download, release: download.group === 'desktop' ? (isError ? {platform: download.platform as DesktopPlatform, status: 'error' as const, versions: []} : releases[download.platform as DesktopPlatform]) : undefined}));
  return <div className="relative z-10"><div className="grid grid-cols-1 gap-[18px] sm:grid-cols-[.72fr_1.28fr]">{(['mobile', 'desktop'] as const).map(group => <div className="grid gap-[11px]" key={group}><h3 className="mb-[5px] text-[.78rem] font-bold uppercase tracking-[.1em] text-[#aebfad]">{labels[group]}</h3>{display.filter(download => download.group === group).map(download => <DownloadCard key={download.platform} download={download} recommended={match === download.platform} labels={local} loading={isPending}/>)}</div>)}</div><p className="mt-3 text-[.88rem] leading-[1.5] text-[#9cac99]" role="status">{labels.note}</p></div>;
}
