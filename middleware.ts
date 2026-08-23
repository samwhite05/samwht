import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/timesheet/session';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/timesheet/login')) {
    return NextResponse.next();
  }

  const secret = process.env.TIMESHEET_CODE?.trim();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (secret && (await verifySession(token, secret))) {
    return NextResponse.next();
  }

  const login = new URL('/timesheet/login', request.url);
  if (pathname !== '/timesheet') {
    login.searchParams.set('next', pathname);
  }
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/timesheet', '/timesheet/:path*'],
};
