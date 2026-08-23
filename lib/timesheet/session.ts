const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacHex(message: string, secret: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return toHex(signature);
}

function equalHex(a: string, b: string) {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export const SESSION_COOKIE = 'sw_timesheet';
export const SESSION_DAYS = 30;

export async function signSession(secret: string, expiresAt: number) {
  const payload = String(expiresAt);
  return `${payload}.${await hmacHex(payload, secret)}`;
}

export async function verifySession(token: string | undefined, secret: string) {
  if (!token || !secret) return false;
  const split = token.lastIndexOf('.');
  if (split === -1) return false;
  const payload = token.slice(0, split);
  const signature = token.slice(split + 1);
  const expected = await hmacHex(payload, secret);
  if (!equalHex(signature, expected)) return false;
  const expiresAt = Number(payload);
  return Number.isFinite(expiresAt) && Date.now() < expiresAt;
}
