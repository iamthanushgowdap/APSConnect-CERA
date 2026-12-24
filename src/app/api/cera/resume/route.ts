import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';
import { sanitizeFileName } from '@/lib/pdf-generator';
import { generateAtsResumePdf } from '@/lib/ats-resume-pdf';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request, ['student', 'alumni', 'faculty', 'admin']);
    if (!auth.ok) {
      return auth.response;
    }

    const { user, role, supabaseAdmin } = auth;
    const body = await request.json().catch(() => ({}));
    const requestedUserId = body?.userId || user.id;

    // Only allow users to generate their own resume (admins can generate any)
    if (role !== 'admin' && requestedUserId !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: You can only generate your own resume.' },
        { status: 403 }
      );
    }

    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', requestedUserId)
      .single();

    if (profileError || !profileData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Could not fetch your profile data. Please complete your profile first.',
        },
        { status: 404 }
      );
    }

    const pdfBuffer = await generateAtsResumePdf(profileData);
    const safeFileName = sanitizeFileName(
      `${profileData.full_name || 'Resume'}_ATS_Resume.pdf`,
      'Resume_ATS.pdf'
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFileName}"`,
        'Cache-Control': 'private, no-store, max-age=0',
      },
    });
  } catch (error: unknown) {
    console.error('Resume generation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'An error occurred while generating your resume. Please try again.',
      },
      { status: 500 }
    );
  }
}
