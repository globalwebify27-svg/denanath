import { NextResponse } from 'next/server';
import { DMH_API_CONFIG } from '@/lib/dmhApi';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorizedResponse } from '@/lib/auth';

// Helper to extract AppTrana Incident details if blocked
function extractAppTranaDetails(html: string): { incidentId: string | null; ip: string | null; time: string | null } {
  const incidentMatch = html.match(/<td><strong>ID<\/strong><\/td>\s*<td>([a-f0-9]{32})<\/td>/i) ||
                        html.match(/Incident\s*ID\s*:\s*([a-f0-9]{32})/i) ||
                        html.match(/([a-f0-9]{32})/i);
  const ipMatch = html.match(/<td><strong>IP<\/strong><\/td>\s*<td>([0-9a-f.:]+)<\/td>/i);
  const timeMatch = html.match(/<td><strong>Time<\/strong><\/td>\s*<td>([^<]+)<\/td>/i);
  return {
    incidentId: incidentMatch ? incidentMatch[1] : null,
    ip: ipMatch ? ipMatch[1].trim() : null,
    time: timeMatch ? timeMatch[1].trim() : null,
  };
}

// GET /api/dmh - Live diagnostic endpoint to test DMH API connectivity (Admin Only)
export async function GET(req: Request) {
  const session = await getAdminSession(req);
  if (!session) {
    return unauthorizedResponse('Unauthorized: Diagnostics are restricted to authenticated administrators');
  }

  const testUrl = `${DMH_API_CONFIG.baseUrl}doctorList.php`;
  try {
    // Also check server's true outbound IP
    let serverOutboundIp: string | null = null;
    try {
      const ipRes = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(3000) });
      if (ipRes.ok) {
        const ipData = await ipRes.json();
        serverOutboundIp = ipData.ip;
      }
    } catch {}

    const res = await fetch(testUrl, {
      method: 'POST',
      headers: DMH_API_CONFIG.headers,
      body: JSON.stringify({ action: 'speciality' }),
    });
    const text = await res.text();
    const isBlocked = res.status === 406 || text.includes('Not Acceptable') || text.includes('suspicious behavior');
    const appTrana = isBlocked ? extractAppTranaDetails(text) : { incidentId: null, ip: null, time: null };

    let parsed: any = null;
    try {
      parsed = JSON.parse(text);
    } catch {}

    return NextResponse.json({
      status: res.status,
      statusText: res.statusText,
      blockedByAppTrana: isBlocked,
      appTranaIncidentId: appTrana.incidentId,
      appTranaDetectedIP: appTrana.ip,
      serverOutboundIp: serverOutboundIp,
      success: res.status === 200 && !isBlocked && !!parsed?.specialityJSON,
      specialityCount: parsed?.specialityJSON?.length || 0,
      headersSent: {
        'User-Agent': DMH_API_CONFIG.headers['User-Agent'],
        'Referer': (DMH_API_CONFIG.headers as any)['Referer'],
        'Origin': (DMH_API_CONFIG.headers as any)['Origin'],
        'Content-Type': DMH_API_CONFIG.headers['Content-Type'],
      },
      appTranaDetails: appTrana,
      responsePreview: text.substring(0, 1500),
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({
      status: 'FETCH_ERROR',
      error: err.message,
      cause: err.cause ? String(err.cause) : null,
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}

let cachedDrAhis: { data: any[]; timestamp: number } | null = null;
let cachedSpecialities: { data: any[]; timestamp: number } | null = null;
const CACHE_TTL = 5 * 60 * 1000;

async function getSpecialitiesFromDb(): Promise<any[]> {
  try {
    const dbDepts = await prisma.department.findMany({
      where: { status: true },
      orderBy: { name: 'asc' },
    });
    return dbDepts.map((d: any) => ({
      id: d.dmhSpecialityId || d.id,
      speciality_id: d.dmhSpecialityId || d.id,
      speciality_name: d.name,
      specialty_id: d.dmhSpecialityId || d.id,
      specialty_name: d.name,
      active_yesno: d.status ? '1' : '0',
    }));
  } catch (err) {
    console.error('[DMH API] DB Fallback error for specialities:', err);
    return [];
  }
}

async function getCachedOrFetchSpecialities(): Promise<any[]> {
  const now = Date.now();
  if (cachedSpecialities && now - cachedSpecialities.timestamp < CACHE_TTL) {
    return cachedSpecialities.data;
  }
  try {
    const specUrl = `${DMH_API_CONFIG.baseUrl}doctorList.php`;
    const specRes = await fetch(specUrl, {
      method: 'POST',
      headers: DMH_API_CONFIG.headers,
      body: JSON.stringify({ action: 'drAhisSpeciality' }),
    });
    if (specRes.ok) {
      const parsed = await specRes.json();
      const rawList = parsed.drAhisSpecialityJSON || (Array.isArray(parsed) ? parsed : []);
      if (Array.isArray(rawList) && rawList.length > 0) {
        const normalized = rawList.map((s: any) => ({
          id: String(s.specialty_id || s.id || '').trim(),
          speciality_id: String(s.specialty_id || s.speciality_id || s.id || '').trim(),
          speciality_name: String(s.specialty_name || s.speciality_name || s.name || '').trim(),
          specialty_id: String(s.specialty_id || s.speciality_id || s.id || '').trim(),
          specialty_name: String(s.specialty_name || s.speciality_name || s.name || '').trim(),
          active_yesno: String(s.active_yesno ?? '1'),
        }));
        cachedSpecialities = { data: normalized, timestamp: now };
        return normalized;
      }
    }
  } catch (err) {
    console.warn('[DMH API] Failed fetching drAhisSpeciality from API, using DB fallback:', err);
  }

  const fallback = await getSpecialitiesFromDb();
  if (fallback.length > 0) {
    cachedSpecialities = { data: fallback, timestamp: now };
  }
  return fallback;
}

async function getFallbackDoctorsFromDb(): Promise<any[]> {
  try {
    const dbDocs = await prisma.doctor.findMany({
      orderBy: { name: 'asc' },
    });
    return dbDocs.map((doc: any) => ({
      doctor_id: doc.dmhDoctorId || doc.id,
      doctor_code: doc.dmhDoctorId || doc.id,
      speciality_id: doc.dmhSpecialityId || '',
      speciality_name: doc.specialty || '',
      doctor_name: doc.name,
      first_name: doc.name?.replace(/^Dr\.\s*/i, '').split(' ')[0] || '',
      last_name: doc.name?.replace(/^Dr\.\s*/i, '').split(' ').slice(1).join(' ') || '',
      gender: doc.gender || '',
      qualification: doc.qualifications || '',
      consultant_type: doc.consultantType || 'Consultant',
      OpdScheduleYN: doc.hasOpdSchedule || (doc.timings && doc.timings !== '[]') ? 'Yes' : 'No',
      service_point_id: doc.dmhServicePointId || null,
      service_center_id: doc.dmhServiceCenterId || null,
      doctorImage: doc.image || '',
      photo: doc.image || '',
      isApp: 'N',
    }));
  } catch (err) {
    console.error('[DMH API] DB Fallback error for doctors:', err);
    return [];
  }
}

async function getCachedOrFetchDrAhis(): Promise<any[]> {
  const now = Date.now();
  if (cachedDrAhis && now - cachedDrAhis.timestamp < CACHE_TTL) {
    return cachedDrAhis.data;
  }
  try {
    const drAhisUrl = `${DMH_API_CONFIG.baseUrl}doctorList.php`;
    const drAhisRes = await fetch(drAhisUrl, {
      method: 'POST',
      headers: DMH_API_CONFIG.headers,
      body: JSON.stringify({ action: 'drAhis' }),
    });
    if (!drAhisRes.ok) {
      console.warn(`[DMH API] drAhis HTTP error ${drAhisRes.status}, falling back to DB`);
      const fallback = await getFallbackDoctorsFromDb();
      if (fallback.length > 0) cachedDrAhis = { data: fallback, timestamp: now };
      return fallback;
    }
    const text = await drAhisRes.text();
    const parsed = JSON.parse(text);
    const allDocs = parsed.drAhisJSON || [];
    if (Array.isArray(allDocs) && allDocs.length > 0) {
      cachedDrAhis = { data: allDocs, timestamp: now };
      return allDocs;
    }
    const fallback = await getFallbackDoctorsFromDb();
    if (fallback.length > 0) cachedDrAhis = { data: fallback, timestamp: now };
    return fallback;
  } catch (e) {
    console.error('[DMH API] drAhis fetch/parse error, falling back to DB:', e);
    const fallback = await getFallbackDoctorsFromDb();
    if (fallback.length > 0) cachedDrAhis = { data: fallback, timestamp: now };
    return fallback;
  }
}

export async function POST(request: Request) {
  try {
    // Validate request origin to block CSRF and cross-origin abuse
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return NextResponse.json({ error: 'Cross-origin requests are not allowed' }, { status: 403 });
        }
      } catch {}
    }

    const body = await request.json();
    const { action, ...restParams } = body;

    // ── Special case: speciality & drAhisSpeciality ───────────────────────────
    // Directly uses complete official 113 specialties from drAhisSpeciality
    // with in-memory caching and automatic fallback to DB Department table
    if (action === 'speciality' || action === 'drAhisSpeciality') {
      const allSpecs = await getCachedOrFetchSpecialities();
      const activeSpecs = allSpecs.filter((s: any) => s.active_yesno !== '0');
      const sortedActive = [...activeSpecs].sort((a, b) => a.speciality_name.localeCompare(b.speciality_name));
      const sortedAll = [...allSpecs].sort((a, b) => a.speciality_name.localeCompare(b.speciality_name));

      return NextResponse.json({
        specialityJSON: sortedActive,
        drAhisSpecialityJSON: sortedAll,
      });
    }

    // ── Special case: drAhis ─────────────────────────────────────────────────
    // Fast in-memory cached handler for hospital doctor directory
    if (action === 'drAhis') {
      const allDocs = await getCachedOrFetchDrAhis();
      return NextResponse.json({ drAhisJSON: allDocs });
    }

    // ── Special case: speciality_doctor ──────────────────────────────────────
    // The backend does NOT support this action natively (returns empty).
    // We call drAhis (which returns ALL doctors with service_point_id & OpdScheduleYN),
    // cache the result for 5 minutes, then filter by speciality_id.
    if (action === 'speciality_doctor') {
      const allDocs = await getCachedOrFetchDrAhis();

      // Filter by speciality_id if provided
      const specId = restParams.speciality_id ? String(restParams.speciality_id) : null;
      const filtered = specId
        ? allDocs.filter((d: any) => String(d.speciality_id) === specId)
        : allDocs;

      // Normalize fields so existing frontend code works:
      // - doctor_code → doctor_id
      // - isApp starts as 'N' and must be checked strictly from opd_day_time API
      const doctorJSON = filtered.map((d: any) => ({
        ...d,
        doctor_id: d.doctor_id || d.doctor_code || '',
        isApp: 'N',
      }));

      console.log(`[DMH API] speciality_doctor (via drAhis) spec=${specId}: ${doctorJSON.length} doctors`);
      return NextResponse.json({ doctorJSON });
    }
    // ────────────────────────────────────────────────────────────────────────

    const endpoint = DMH_API_CONFIG.endpoints[action as keyof typeof DMH_API_CONFIG.endpoints];
    if (!action || !endpoint) {
      return NextResponse.json({ error: 'Invalid or missing action' }, { status: 400 });
    }

    const url = `${DMH_API_CONFIG.baseUrl}${endpoint}`;
    console.log(`[DMH API Request] Calling ${url} with body:`, body);

    const response = await fetch(url, {
      method: 'POST',
      headers: DMH_API_CONFIG.headers,
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let data;
    try {
      const jsonStart = text.search(/[{[]/);
      const cleanText = jsonStart > 0 && !text.trimStart().startsWith('<') ? text.slice(jsonStart) : text;
      data = JSON.parse(cleanText);
      console.log(`[DMH API] Success -> ${action}:`, data);
    } catch (e) {
      console.error(`[DMH API] Error parsing JSON for ${action}:`, text);
      const isBlocked = response.status === 406 || text.includes('Not Acceptable') || text.includes('suspicious behavior');
      const details = isBlocked ? extractAppTranaDetails(text) : { incidentId: null, ip: null, time: null };
      return NextResponse.json({
        error: isBlocked
          ? `Blocked by AppTrana WAF (HTTP 406). Incident ID: ${details.incidentId || 'Unknown'} (Detected IP: ${details.ip || 'Unknown'})`
          : 'Invalid JSON response from DMH API',
        blockedByAppTrana: isBlocked,
        appTranaIncidentId: details.incidentId,
        appTranaDetectedIP: details.ip,
        httpStatus: response.status,
        raw: text.substring(0, 1000),
      }, { status: response.status === 406 ? 406 : 500 });
    }

    return NextResponse.json(data);

  } catch (error: any) {
    console.error('DMH API Error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch from DMH API',
        details: error.message,
        cause: error.cause ? String(error.cause) : null
      },
      { status: 500 }
    );
  }
}
