import type { SupabaseClient } from "@supabase/supabase-js";

export interface AuditLogInput {
  actorId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
}

/**
 * Best-effort immutable audit log writer using a service-role Supabase client.
 * Never throws so primary admin actions are never blocked by logging failures.
 */
export async function logAdminAction(
  supabaseAdmin: SupabaseClient,
  input: AuditLogInput
): Promise<void> {
  try {
    await supabaseAdmin.from("admin_audit_logs").insert({
      actor_id: input.actorId || null,
      actor_name: input.actorName || null,
      actor_email: input.actorEmail || null,
      actor_role: input.actorRole || "admin",
      action: input.action,
      target_type: input.targetType || null,
      target_id: input.targetId || null,
      summary: input.summary,
      metadata: input.metadata || {},
    });
  } catch (err) {
    console.warn("Audit log write skipped:", err);
  }
}
