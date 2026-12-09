import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action') || 'speciality_doctor';
  const speciality_id = searchParams.get('speciality_id') || '8';
  const doctor_id = searchParams.get('doctor_id');

  const payload: Record<string, string> = { action, speciality_id };
  if (doctor_id) payload.doctor_id = doctor_id;

  try {
    const res = await fetch('https://mapp.dmhospital.org/dmhApiRef/appointment_dummy/doctorList.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': 'https://www.dmhospital.org/',
        'Origin': 'https://www.dmhospital.org',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });

    const text = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    return NextResponse.json({ request: payload, status: res.status, response: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ request: payload, error: message }, { status: 500 });
  }
}
