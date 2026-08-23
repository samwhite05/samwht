'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, SESSION_DAYS, signSession } from './session';

export async function loginWithCode(formData: FormData) {
  const code = String(formData.get('code') ?? '').trim();
  const expected = process.env.TIMESHEET_CODE?.trim();
  const nextPath = String(formData.get('next') ?? '/timesheet');
  const safeNext = nextPath.startsWith('/timesheet') ? nextPath : '/timesheet';

  if (!expected || code !== expected) {
    redirect(`/timesheet/login?error=1${safeNext !== '/timesheet' ? `&next=${encodeURIComponent(safeNext)}` : ''}`);
  }

  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const token = await signSession(expected, expiresAt);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(expiresAt),
  });

  redirect(safeNext);
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect('/timesheet/login');
}
