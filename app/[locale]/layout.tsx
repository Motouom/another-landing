import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import QueryProvider from '../query-provider';
import '../styles.css';

const supportedLocales = ['en', 'fr'] as const;

export const metadata: Metadata = {
  title: 'Another — your next place to think',
  description: 'Download Another for desktop and mobile.',
  alternates: {languages: {en: '/en', fr: '/fr'}},
};

export function generateStaticParams() {
  return supportedLocales.map((locale) => ({locale}));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{children: React.ReactNode; params: Promise<{locale: string}>}>) {
  const {locale} = await params;
  if (!supportedLocales.includes(locale as (typeof supportedLocales)[number])) notFound();
  return <html lang={locale}><body><QueryProvider>{children}</QueryProvider></body></html>;
}
