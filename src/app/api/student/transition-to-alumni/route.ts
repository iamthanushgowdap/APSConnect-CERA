import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';

interface TransitionPayload {
  graduationYear?: number | string;
  placementCompany?: string;
  placementJobTitle?: string;
  linkedinUrl?: string;
  referralInfo?: string;
}

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ['student']);
  if (!auth.ok) return auth.response;

  const { user, supabaseAdmin } = auth;

  try {
    // 1. Verify global feature flag is enabled
    const { data: settings, error: settingsError } = await supabaseAdmin
      .from('site_settings')
      .select('enablealumnitransition')
      .limit(1)
      .maybeSingle();

    if (settingsError) {
      return NextResponse.json(
        { error: 'Unable to verify site settings right now.' },
        { status: 500 }
      );
    }

    if (!settings?.enablealumnitransition) {
      return NextResponse.json(
        { error: 'Alumni transition is currently disabled by the administrator.' },
        { status: 403 }
      );
    }

    // 2. Verify student profile eligibility on the server
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('id, role, semester, is_approved')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found.' },
        { status: 404 }
      );
    }

    if (profile.role !== 'student') {
      return NextResponse.json(
        { error: 'Only student accounts can transition to alumni.' },
        { status: 400 }
      );
    }

    if (!profile.is_approved) {
      return NextResponse.json(
        { error: 'Your account must be approved before transitioning to alumni.' },
        { status: 403 }
      );
    }

    if (profile.semester !== '8th Sem') {
      return NextResponse.json(
        { error: 'Only 8th Sem students are eligible for alumni transition.' },
        { status: 403 }
      );
    }

    // 3. Parse optional graduation/placement details
    let body: TransitionPayload = {};
    try {
      body = (await request.json()) as TransitionPayload;
    } catch {
      body = {};
    }

    const currentYear = new Date().getFullYear();
    const rawYear =
      body.graduationYear !== undefined && String(body.graduationYear).trim() !== ''
        ? parseInt(String(body.graduationYear), 10)
        : currentYear;

    if (Number.isNaN(rawYear) || rawYear < 1990 || rawYear > currentYear + 1) {
      return NextResponse.json(
        { error: 'Please provide a valid graduation year.' },
        { status: 400 }
      );
    }

    const linkedin = body.linkedinUrl?.trim() || '';
    if (linkedin && !isValidHttpUrl(linkedin)) {
      return NextResponse.json(
        { error: 'Please provide a valid LinkedIn URL starting with https://.' },
        { status: 400 }
      );
    }

    const updates: Record<string, any> = {
      role: 'alumni',
      graduation_year: rawYear,
      updated_at: new Date().toISOString(),
    };

    const company = body.placementCompany?.trim();
    const jobTitle = body.placementJobTitle?.trim();
    const referral = body.referralInfo?.trim();

    if (company) updates.placement_company = company.slice(0, 120);
    if (jobTitle) updates.placement_job_title = jobTitle.slice(0, 120);
    if (linkedin) updates.linkedin_url = linkedin.slice(0, 300);
    if (referral) updates.referral_info = referral.slice(0, 1000);

    // 4. Perform the role transition using service role
    const { data: updatedProfile, error: updateError } = await supabaseAdmin
      .from('user_profiles')
      .update(updates)
      .eq('id', user.id)
      .select('id, role, graduation_year, placement_company, placement_job_title, linkedin_url')
      .single();

    if (updateError) {
      console.error('Alumni transition update failed:', updateError);
      return NextResponse.json(
        { error: 'Failed to transition account to alumni.' },
        { status: 500 }
      );
    }

    // 5. Notify the transitioned user and admins (best-effort)
    try {
      const now = new Date().toISOString();
      const { data: admins } = await supabaseAdmin
        .from('user_profiles')
        .select('id')
        .eq('role', 'admin');

      const notifRows = [
        {
          id: `alumni-welcome-${user.id}-${Date.now()}`,
          user_id: user.id,
          type: 'alumni_transition',
          title: 'Welcome to the Alumni Network!',
          message: `Your account has been upgraded to Alumni status (${rawYear}).`,
          href: '/alumni',
          created_at: now,
          read: false,
        },
        ...(admins || []).map((admin) => ({
          id: `alumni-admin-${user.id}-${admin.id}-${Date.now()}`,
          user_id: admin.id,
          type: 'alumni_transition',
          title: 'Student Transitioned to Alumni',
          message: `${user.email || 'An 8th Sem student'} transitioned to Alumni (${rawYear}).`,
          href: '/admin/users',
          created_at: now,
          read: false,
        })),
      ];

      await supabaseAdmin.from('notifications').insert(notifRows);
    } catch (notifErr) {
      console.warn('Could not send alumni transition notifications:', notifErr);
    }

    return NextResponse.json({
      success: true,
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Error in transition-to-alumni:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
