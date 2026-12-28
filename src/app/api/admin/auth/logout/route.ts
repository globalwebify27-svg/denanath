import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const isHttps = req.headers.get('x-forwarded-proto') === 'https';
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  
  response.cookies.set('adminAuth', '', {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: 0 // Expire immediately
  });

  response.cookies.set('adminData', '', {
    httpOnly: false,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });

  return response;
}
