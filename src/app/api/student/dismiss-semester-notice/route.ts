import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ['student']);
  if (!auth.ok) return auth.response;

  const { user, supabaseAdmin } = auth;

  try {
    const { error } = await supabaseAdmin
      .from('user_profiles')
      .update({
        semester_notice_dismissed: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) {
      console.error('Failed to dismiss semester notice:', error);
      return NextResponse.json(
        { error: 'Unable to clear notice right now. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Dismiss semester notice API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
