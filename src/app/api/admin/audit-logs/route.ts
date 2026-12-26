import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server-auth";
import { logAdminAction } from "@/lib/audit-log";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["admin"]);
  if (!auth.ok) return auth.response;

  const { supabaseAdmin } = auth;
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action")?.trim();
  const rawLimit = Number(searchParams.get("limit"));
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 10), 500) : 150;

  let query = supabaseAdmin
    .from("admin_audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (action && action !== "all") {
    query = query.eq("action", action);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Failed to fetch audit logs:", error);
    return NextResponse.json({ error: "Failed to load audit logs." }, { status: 500 });
  }

  return NextResponse.json({ logs: data || [] });
}

const STAFF_ALLOWED_ACTIONS = new Set([
  "result_saved",
  "meeting_scheduled",
  "fee_reminder_sent",
  "fee_updated",
]);

const ADMIN_ONLY_ACTIONS = new Set([
  "maintenance_updated",
  "settings_updated",
  "semester_promoted",
]);

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["admin", "faculty"]);
  if (!auth.ok) return auth.response;

  const { user, role, supabaseAdmin } = auth;
  const body = await request.json().catch(() => null);
  if (!body || !body.action || !body.summary) {
    return NextResponse.json({ error: "Missing action or summary." }, { status: 400 });
  }

  const action = String(body.action).trim().slice(0, 80);
  const isAllowed =
    STAFF_ALLOWED_ACTIONS.has(action) || (role === "admin" && ADMIN_ONLY_ACTIONS.has(action));
  if (!isAllowed) {
    return NextResponse.json({ error: "Unauthorized audit action type." }, { status: 403 });
  }

  const { data: profile } = await supabaseAdmin
    .from("user_profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  await logAdminAction(supabaseAdmin, {
    actorId: user.id,
    actorName: profile?.full_name || user.user_metadata?.displayName || user.email || "Admin",
    actorEmail: profile?.email || user.email || null,
    actorRole: role,
    action,
    targetType: body.targetType ? String(body.targetType).slice(0, 80) : null,
    targetId: body.targetId ? String(body.targetId).slice(0, 120) : null,
    summary: String(body.summary).slice(0, 500),
    metadata:
      body.metadata && typeof body.metadata === "object" && !Array.isArray(body.metadata)
        ? body.metadata
        : {},
  });

  return NextResponse.json({ success: true });
}
