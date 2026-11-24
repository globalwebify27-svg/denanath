import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_development';

async function verifyEdgeJwt(token: string): Promise<boolean> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    const [headerB64, payloadB64, signatureB64] = parts;

    // Decode and check exp
    const binaryPayload = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(binaryPayload);
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(JWT_SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const data = enc.encode(`${headerB64}.${payloadB64}`);
    const binarySig = atob(signatureB64.replace(/-/g, '+').replace(/_/g, '/'));
    const sigBytes = new Uint8Array(binarySig.length);
    for (let i = 0; i < binarySig.length; i++) {
      sigBytes[i] = binarySig.charCodeAt(i);
    }

    return await crypto.subtle.verify('HMAC', key, sigBytes, data);
  } catch {
    return false;
  }
}

function extractToken(request: NextRequest): string | null {
  const authCookie = request.cookies.get('adminAuth')?.value;
  if (authCookie) return authCookie;

  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }

  return null;
}

export async function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // 1. Protect Admin API Routes (exclude login)
  if (pathname.startsWith('/api/admin') && pathname !== '/api/admin/auth/login') {
    const token = extractToken(request);
    const isValid = token ? await verifyEdgeJwt(token) : false;

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required' },
        { status: 401 }
      );
    }
  }

  // 2. Protect Admin Frontend Pages
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = extractToken(request);
    const isValid = token ? await verifyEdgeJwt(token) : false;

    if (!isValid) {
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }
  }

  // 3. If already logged in, redirect away from /admin/login to /admin
  if (pathname === '/admin/login') {
    const token = extractToken(request);
    const isValid = token ? await verifyEdgeJwt(token) : false;
    if (isValid) {
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/admin',
    '/api/admin/:path*'
  ],
};
