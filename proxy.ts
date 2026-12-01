import {NextResponse, type NextRequest} from 'next/server';

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname !== '/') return NextResponse.next();
  const locale = request.headers.get('accept-language')?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
  return NextResponse.redirect(new URL(`/${locale}`, request.url));
}

export const config = {matcher: '/'};
