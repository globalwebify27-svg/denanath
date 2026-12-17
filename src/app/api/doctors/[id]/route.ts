import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getAdminSession, unauthorizedResponse } from "@/lib/auth";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: resolvedParams.id },
    });
    if (!doctor) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(doctor);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch doctor" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const resolvedParams = await params;
  try {
    const data = await request.json();
    const doctor = await prisma.doctor.update({
      where: { id: resolvedParams.id },
      data: {
        name: data.name,
        isAppAllowed: data.isAppAllowed,
        specialty: data.specialty,
        qualifications: data.qualifications,
        image: data.image,
        timings: data.timings,
        additionalOpd: data.additionalOpd,
        education: data.education,
        training: data.training,
        experience: data.experience,
        publications: data.publications,
        seoMetaTitle: data.seoMetaTitle,
        seoMetaDescription: data.seoMetaDescription,
        seoKeywords: data.seoKeywords,
        isCustomizedByAdmin: true,
      },
    });
    const { revalidatePath } = require("next/cache");
    revalidatePath("/", "layout");
    return NextResponse.json(doctor);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update doctor" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const resolvedParams = await params;
  try {
    await prisma.doctor.delete({
      where: { id: resolvedParams.id },
    });
    const { revalidatePath } = require("next/cache");
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete doctor" }, { status: 500 });
  }
}
