import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';
import { logAdminAction } from '@/lib/audit-log';

const ORDERED_SEMESTERS = [
  '1st Sem',
  '2nd Sem',
  '3rd Sem',
  '4th Sem',
  '5th Sem',
  '6th Sem',
  '7th Sem',
  '8th Sem',
] as const;

type ValidSemester = (typeof ORDERED_SEMESTERS)[number];

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ['admin']);
  if (!auth.ok) return auth.response;

  const { user, supabaseAdmin } = auth;

  try {
    const body = await request.json().catch(() => ({}));
    const mode = body?.mode === 'single' ? 'single' : 'bulk';
    const rawRemarks =
      typeof body?.remarks === 'string' ? body.remarks.trim().slice(0, 600) : '';

    if (!rawRemarks) {
      return NextResponse.json(
        { error: 'Please enter remarks/message to notify students.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();

    if (mode === 'single') {
      const studentId = typeof body?.studentId === 'string' ? body.studentId.trim() : '';
      const toSemester = typeof body?.toSemester === 'string' ? body.toSemester.trim() : '';

      if (!studentId || !ORDERED_SEMESTERS.includes(toSemester as ValidSemester)) {
        return NextResponse.json(
          { error: 'Valid student ID and target semester are required.' },
          { status: 400 }
        );
      }

      const { data: student, error: fetchError } = await supabaseAdmin
        .from('user_profiles')
        .select('id, role, semester, full_name, email')
        .eq('id', studentId)
        .maybeSingle();

      if (fetchError || !student) {
        return NextResponse.json(
          { error: 'Student profile not found.' },
          { status: 404 }
        );
      }

      if (student.role !== 'student') {
        return NextResponse.json(
          { error: 'Only student accounts can have their semester updated.' },
          { status: 400 }
        );
      }

      const fromSemester = student.semester || 'Unspecified';

      const { error: updateError } = await supabaseAdmin
        .from('user_profiles')
        .update({
          semester: toSemester,
          semester_notice_from: fromSemester,
          semester_notice_message: rawRemarks,
          semester_notice_at: now,
          semester_notice_dismissed: false,
          updated_at: now,
        })
        .eq('id', student.id);

      if (updateError) {
        console.error('Single semester update failed:', updateError);
        return NextResponse.json(
          { error: 'Failed to update student semester.' },
          { status: 500 }
        );
      }

      try {
        await supabaseAdmin.from('notifications').insert({
          id: `sem-update-${student.id}-${Date.now()}`,
          user_id: student.id,
          type: 'semester_promotion',
          title: `Semester Updated: ${fromSemester} → ${toSemester}`,
          message: rawRemarks,
          href: '/student',
          created_at: now,
          read: false,
        });
      } catch (notifErr) {
        console.warn('Could not insert semester update notification:', notifErr);
      }

      return NextResponse.json({
        success: true,
        promotedCount: 1,
        fromSemester,
        toSemester,
      });
    }

    // ── BULK PROMOTION MODE ──
    const fromSemester =
      typeof body?.fromSemester === 'string' ? body.fromSemester.trim() : '';
    const branch = typeof body?.branch === 'string' ? body.branch.trim() : 'ALL';
    const excludeIds: string[] = Array.isArray(body?.excludeIds)
      ? body.excludeIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];

    const fromIndex = ORDERED_SEMESTERS.indexOf(fromSemester as ValidSemester);
    if (fromIndex === -1 || fromIndex >= ORDERED_SEMESTERS.length - 1) {
      return NextResponse.json(
        {
          error:
            'Please choose a valid semester between 1st Sem and 7th Sem. 8th Sem students use Alumni Transition.',
        },
        { status: 400 }
      );
    }

    const toSemester = ORDERED_SEMESTERS[fromIndex + 1];

    let query = supabaseAdmin
      .from('user_profiles')
      .select('id, branch, semester, full_name')
      .eq('role', 'student')
      .eq('is_approved', true)
      .eq('semester', fromSemester);

    if (branch && branch !== 'ALL') {
      query = query.eq('branch', branch);
    }

    const { data: candidates, error: candidatesError } = await query;
    if (candidatesError) {
      console.error('Failed to query eligible students:', candidatesError);
      return NextResponse.json(
        { error: 'Failed to load eligible students for promotion.' },
        { status: 500 }
      );
    }

    const excludedSet = new Set(excludeIds);
    const toPromote = (candidates || []).filter((s) => !excludedSet.has(s.id));
    const skippedCount = (candidates || []).length - toPromote.length;

    if (toPromote.length === 0) {
      return NextResponse.json(
        { error: 'No students selected for promotion.' },
        { status: 400 }
      );
    }

    const ids = toPromote.map((s) => s.id);

    const { error: updateError } = await supabaseAdmin
      .from('user_profiles')
      .update({
        semester: toSemester,
        semester_notice_from: fromSemester,
        semester_notice_message: rawRemarks,
        semester_notice_at: now,
        semester_notice_dismissed: false,
        updated_at: now,
      })
      .in('id', ids);

    if (updateError) {
      console.error('Bulk semester promotion update failed:', updateError);
      return NextResponse.json(
        { error: 'Failed to promote students. Please try again.' },
        { status: 500 }
      );
    }

    // Best-effort notification insert for every promoted student
    try {
      const ts = Date.now();
      const notifRows = toPromote.map((s) => ({
        id: `sem-promo-${s.id}-${ts}`,
        user_id: s.id,
        type: 'semester_promotion',
        title: `Promoted to ${toSemester}`,
        message: `${fromSemester} → ${toSemester}: ${rawRemarks}`,
        href: '/student',
        created_at: now,
        read: false,
      }));
      await supabaseAdmin.from('notifications').insert(notifRows);
    } catch (notifErr) {
      console.warn('Could not insert bulk promotion notifications:', notifErr);
    }

    // Best-effort immutable audit log
    await logAdminAction(supabaseAdmin, {
      actorId: user.id,
      actorName: user.user_metadata?.displayName || user.email || 'Admin',
      actorEmail: user.email || null,
      actorRole: 'admin',
      action: 'semester_promoted',
      targetType: 'students',
      targetId: `${fromSemester}->${toSemester}`,
      summary: `Promoted ${toPromote.length} student(s) from ${fromSemester} to ${toSemester}${branch && branch !== 'ALL' ? ` (${branch})` : ''}`,
      metadata: {
        fromSemester,
        toSemester,
        branch: branch || 'ALL',
        promotedCount: toPromote.length,
        skippedCount,
        remarks: rawRemarks,
      },
    });

    return NextResponse.json({
      success: true,
      promotedCount: toPromote.length,
      skippedCount,
      fromSemester,
      toSemester,
      promotedBy: user.id,
    });
  } catch (error) {
    console.error('Promote semester API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
