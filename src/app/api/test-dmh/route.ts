import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const action = searchParams.get('action') || 'speciality_doctor';
  const speciality_id = searchParams.get('speciality_id') || '8';
  const doctor_id = searchParams.get('doctor_id');

  const payload: Record<string, string> = { action, speciality_id };
  if (doctor_id) payload.doctor_id = doctor_id;

  try {
    const res = await fetch(`${origin}/api/dmh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json({ request: payload, status: res.status, response: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ request: payload, error: message }, { status: 500 });
  }
}
