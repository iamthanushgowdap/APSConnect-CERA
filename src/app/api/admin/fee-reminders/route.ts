import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server-auth";
import { logAdminAction } from "@/lib/audit-log";

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["admin", "faculty"]);
  if (!auth.ok) return auth.response;

  const { user, role, supabaseAdmin } = auth;
  const body = await request.json().catch(() => ({}));
  const customMessage =
    typeof body?.message === "string" && body.message.trim()
      ? body.message.trim().slice(0, 300)
      : "";

  // Load all unpaid/partial/overdue fee records
  const { data: pendingFees, error } = await supabaseAdmin
    .from("fee_records")
    .select("id, student_id, semester, total_amount, paid_amount, due_date, payment_status")
    .neq("payment_status", "paid");

  if (error) {
    console.error("Failed to fetch pending fees:", error);
    return NextResponse.json({ error: "Failed to load pending fee records." }, { status: 500 });
  }

  const dueRows = (pendingFees || []).filter(
    (r) => Number(r.total_amount || 0) - Number(r.paid_amount || 0) > 0
  );

  if (dueRows.length === 0) {
    return NextResponse.json({ success: true, notifiedCount: 0, message: "No pending fee dues found." });
  }

  const now = new Date().toISOString();
  const ts = Date.now();
  const notifRows = dueRows.map((fee) => {
    const balance = Math.max(0, Number(fee.total_amount || 0) - Number(fee.paid_amount || 0));
    return {
      id: `fee-rem-${fee.id}-${ts}`,
      user_id: fee.student_id,
      type: "fee_reminder",
      title: "Fee Payment Reminder",
      message:
        customMessage ||
        `Pending balance of ₹${balance.toLocaleString("en-IN")} for ${fee.semester || "current semester"}${fee.due_date ? ` (Due: ${fee.due_date})` : ""}.`,
      href: "/student/fee-details",
      created_at: now,
      read: false,
    };
  });

  const { error: notifErr } = await supabaseAdmin.from("notifications").insert(notifRows);
  if (notifErr) {
    console.error("Failed to send fee reminders:", notifErr);
    return NextResponse.json({ error: "Failed to deliver reminder notifications." }, { status: 500 });
  }

  await logAdminAction(supabaseAdmin, {
    actorId: user.id,
    actorName: user.user_metadata?.displayName || user.email || "Staff",
    actorEmail: user.email || null,
    actorRole: role,
    action: "fee_reminder_sent",
    targetType: "fee_records",
    targetId: "bulk",
    summary: `Sent fee dues reminders to ${notifRows.length} pending student record(s)`,
    metadata: { notifiedCount: notifRows.length, customMessage: customMessage || null },
  });

  return NextResponse.json({ success: true, notifiedCount: notifRows.length });
}
