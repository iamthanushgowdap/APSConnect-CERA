import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const MAX_MESSAGE_LENGTH = 2000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(key);
  if (!entry || now > entry.resetAt) {
    ipHits.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many support requests. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Support service is temporarily unavailable.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const contact = String(body.contact || '').trim().slice(0, 160);
    const category = String(body.category || 'General Support').trim().slice(0, 80);
    const message = String(body.message || '').trim();

    // Never trust client-supplied userId/role: only attach identity when verified by Supabase Auth
    const supabaseUrlCheck = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    let submittedByUid: string | null = null;
    let verifiedRole = 'visitor';

    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ') && supabaseUrlCheck && supabaseAnonKey) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token) {
        const tokenClient = createClient(supabaseUrlCheck, supabaseAnonKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        const { data: userData } = await tokenClient.auth.getUser(token);
        if (userData?.user) {
          submittedByUid = userData.user.id;
          const adminLookup = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false },
          });
          const { data: prof } = await adminLookup
            .from('user_profiles')
            .select('role')
            .eq('id', userData.user.id)
            .maybeSingle();
          if (prof?.role) {
            verifiedRole = String(prof.role).toLowerCase();
          }
        }
      }
    }

    const role = verifiedRole;

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
    }
    if (!contact || contact.length < 4) {
      return NextResponse.json(
        { error: 'Please enter your email or USN so we can follow up.' },
        { status: 400 }
      );
    }
    if (message.length < 15) {
      return NextResponse.json(
        { error: 'Please describe your issue in at least 15 characters.' },
        { status: 400 }
      );
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.` },
        { status: 400 }
      );
    }

    const allowedRoles = new Set(['student', 'faculty', 'alumni', 'pending', 'visitor']);
    const normalizedRole = allowedRoles.has(role) ? role : 'visitor';
    const roleLabel =
      normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1);

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const reportId = `support-${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const formattedContent = `[Support · ${roleLabel} · ${category}]\nFrom: ${name} (${contact})\n\n${message}`;

    const { error: insertError } = await supabaseAdmin.from('reports').insert({
      id: reportId,
      recipientType: 'admin',
      reportContent: formattedContent,
      submittedAt: now,
      status: 'new',
      contextBranch: `${roleLabel} Support`,
      contextSemester: category,
      submittedByUid,
      submittedByName: name,
      submittedByUsn: contact,
    });

    if (insertError) {
      console.error('Support insert error:', insertError);
      return NextResponse.json(
        { error: 'Could not submit your support request. Please try again.' },
        { status: 500 }
      );
    }

    // Best-effort notification to admins
    try {
      const { data: admins } = await supabaseAdmin
        .from('user_profiles')
        .select('id')
        .eq('role', 'admin');

      if (admins && admins.length > 0) {
        await supabaseAdmin.from('notifications').insert(
          admins.map((admin) => ({
            id: `support-notif-${reportId}-${admin.id}`,
            user_id: admin.id,
            type: 'report',
            title: `New Support Request (${roleLabel})`,
            message: `${name} submitted a ${category.toLowerCase()} request.`,
            href: '/admin/reports',
            created_at: now,
            read: false,
          }))
        );
      }
    } catch (notifErr) {
      console.warn('Could not notify admins of support request:', notifErr);
    }

    return NextResponse.json({ success: true, id: reportId });
  } catch (error) {
    console.error('Support API error:', error);
    return NextResponse.json(
      { error: 'Unexpected error while submitting support request.' },
      { status: 500 }
    );
  }
}
