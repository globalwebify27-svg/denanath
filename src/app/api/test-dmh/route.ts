import { NextRequest, NextResponse } from 'next/server';
import { callDMHApi } from '@/lib/dmhApi';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action') || 'speciality_doctor';
  const speciality_id = searchParams.get('speciality_id') || '8';
  const doctor_id = searchParams.get('doctor_id');

  const payload: Record<string, string> = { speciality_id };
  if (doctor_id) payload.doctor_id = doctor_id;

  try {
    const data = await callDMHApi(action, payload);
    return NextResponse.json({ request: { action, ...payload }, response: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ request: { action, ...payload }, error: message }, { status: 500 });
  }
}
