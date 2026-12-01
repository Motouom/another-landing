export type Platform = 'android' | 'ios' | 'windows' | 'mac' | 'linux';

export type Download = {platform: Platform; name: string; detail: string; href?: string; group: 'mobile' | 'desktop'};

// Release engineering fills in a verified URL here when each package is published.
// Until then, controls remain visibly and semantically unavailable.
export const downloads: readonly Download[] = [
  {platform: 'android', name: 'Android', detail: 'Google Play', group: 'mobile'},
  {platform: 'ios', name: 'iPhone & iPad', detail: 'App Store', group: 'mobile'},
  {platform: 'windows', name: 'Windows', detail: 'Windows installer', group: 'desktop'},
  {platform: 'mac', name: 'macOS', detail: 'macOS download', group: 'desktop'},
  {platform: 'linux', name: 'Linux', detail: 'AppImage · .deb · .rpm', group: 'desktop'},
];
