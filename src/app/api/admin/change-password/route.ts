import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request, ['admin']);
    if (!auth.ok) {
      return auth.response;
    }

    const { supabaseAdmin } = auth;
    const { userId, newPassword } = await request.json();

    if (!userId || !newPassword || typeof newPassword !== 'string') {
      return NextResponse.json(
        { error: 'User ID and new password are required' },
        { status: 400 }
      );
    }

    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters and include both letters and numbers' },
        { status: 400 }
      );
    }

    // Verify user exists in Supabase Auth
    const { data: userData, error: getUserError } =
      await supabaseAdmin.auth.admin.getUserById(userId);
    if (getUserError || !userData.user) {
      return NextResponse.json(
        { error: 'User not found in authentication system' },
        { status: 404 }
      );
    }

    // Update password in Supabase Auth ONLY (never store plaintext passwords in user_profiles)
    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: newPassword,
    });

    if (error) {
      console.error('Auth password update error:', error);
      return NextResponse.json(
        { error: 'Failed to update password. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Password change API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
