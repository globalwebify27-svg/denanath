import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_development';

export interface AdminPayload {
  id: string;
  username: string;
  role: string;
  permissions?: string[];
  formAccess?: any[];
}

export function verifyAdminToken(token: string): AdminPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AdminPayload;
    return decoded;
  } catch {
    return null;
  }
}

export async function getAdminSession(req?: Request | NextRequest): Promise<AdminPayload | null> {
  let token: string | undefined;

  // 1. Try reading from NextRequest cookies
  if (req && 'cookies' in req) {
    const nextReq = req as NextRequest;
    if (typeof nextReq.cookies?.get === 'function') {
      token = nextReq.cookies.get('adminAuth')?.value;
    }
  }

  // 2. Try reading from next/headers cookies()
  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get('adminAuth')?.value;
    } catch {}
  }

  // 3. Try reading from Authorization: Bearer <token>
  if (!token && req) {
    const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    }
  }

  if (!token) {
    return null;
  }

  return verifyAdminToken(token);
}

export function unauthorizedResponse(message = 'Unauthorized: Admin authentication required') {
  return NextResponse.json(
    { success: false, error: message },
    { status: 401 }
  );
}
