import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { callDMHApi } from '@/lib/dmhApi';
import { getAdminSession, unauthorizedResponse } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const session = await getAdminSession(req);
  if (!session) {
    return unauthorizedResponse('Unauthorized: Admin authentication required to sync departments');
  }

  try {
    let apiSpecs: any[] = [];
    try {
      const res = await callDMHApi('drAhisSpeciality');
      apiSpecs = res?.drAhisSpecialityJSON || (Array.isArray(res) ? res : []);
    } catch (err: any) {
      console.error('[Sync Departments] Failed to fetch drAhisSpeciality:', err);
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch specialties from DMH API: ' + err.message
      }, { status: 500 });
    }

    if (!Array.isArray(apiSpecs) || apiSpecs.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No specialties returned from DMH API'
      }, { status: 400 });
    }

    const existingDepts = await prisma.department.findMany();
    const norm = (s: string) => (s || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    const deptBySpecId = new Map<string, any>();
    const deptByName = new Map<string, any>();

    for (const d of existingDepts) {
      if (d.dmhSpecialityId) {
        deptBySpecId.set(String(d.dmhSpecialityId).trim(), d);
      }
      deptByName.set(norm(d.name), d);
    }

    let newlyAdded = 0;
    let updated = 0;

    for (const item of apiSpecs) {
      const specId = String(item.specialty_id || item.id || '').trim();
      const specName = String(item.specialty_name || item.name || '').trim();
      const isActive = String(item.active_yesno) === '1';

      if (!specId || !specName) continue;

      // Check if department already exists by dmhSpecialityId or by normalized name
      const existing = deptBySpecId.get(specId) || deptByName.get(norm(specName));

      if (existing) {
        // Preserve admin's manual status setting (e.g. if deactivated, keep deactivated)
        await prisma.department.update({
          where: { id: existing.id },
          data: {
            dmhSpecialityId: specId,
            // Keep existing status so manual deactivations are preserved
            status: existing.status,
          }
        });
        updated++;
      } else {
        await prisma.department.create({
          data: {
            name: specName,
            dmhSpecialityId: specId,
            status: isActive,
          }
        });
        newlyAdded++;
      }
    }

    revalidatePath('/', 'layout');
    revalidatePath('/admin/departments');

    return NextResponse.json({
      success: true,
      message: `Sync successful! Processed ${apiSpecs.length} specialties (${updated} updated, ${newlyAdded} newly added).`,
      total: apiSpecs.length,
      updated,
      newlyAdded
    });

  } catch (error: any) {
    console.error('[Sync Departments Error]:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to sync departments'
    }, { status: 500 });
  }
}
