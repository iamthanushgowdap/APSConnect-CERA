"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SimpleRotatingSpinner } from "@/components/ui/loading-spinners";
import {
  ShieldAlert,
  ArrowLeft,
  Search,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronRight,
  Clock,
  User as UserIcon,
} from "lucide-react";
import { format, isValid, parseISO } from "date-fns";

interface AuditLogRow {
  id: string;
  actor_id: string | null;
  actor_name: string | null;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  summary: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  maintenance_updated: {
    label: "Maintenance",
    color: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
  },
  semester_promoted: {
    label: "Semester Promotion",
    color: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  },
  fee_reminder_sent: {
    label: "Fee Reminder",
    color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  fee_updated: {
    label: "Fee Updated",
    color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  result_saved: {
    label: "Result Updated",
    color: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
  },
  meeting_scheduled: {
    label: "Meet Scheduled",
    color: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
  },
  settings_updated: {
    label: "Settings",
    color: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
  },
};

function formatDate(raw: string): string {
  const d = parseISO(raw);
  return isValid(d) ? format(d, "dd MMM yyyy, hh:mm a") : raw;
}

export default function AdminAuditLogsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      const res = await fetch("/api/admin/audit-logs?limit=250", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!res.ok) throw new Error("Failed to load logs");
      const json = await res.json();
      setLogs(Array.isArray(json.logs) ? json.logs : []);
    } catch (err) {
      console.error("Error loading audit logs:", err);
      setLogs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "admin") {
      setLoading(false);
      router.push(user ? "/dashboard" : "/login");
      return;
    }
    void loadLogs();
  }, [user, authLoading, router, loadLogs]);

  const uniqueActions = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((l) => set.add(l.action));
    return Array.from(set).sort();
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (actionFilter !== "all" && l.action !== actionFilter) return false;
      if (!q) return true;
      return (
        l.summary.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        (l.actor_name || "").toLowerCase().includes(q) ||
        (l.actor_email || "").toLowerCase().includes(q) ||
        (l.target_id || "").toLowerCase().includes(q)
      );
    });
  }, [logs, actionFilter, search]);

  const handleExportCsv = () => {
    const headers = ["Timestamp", "Action", "Actor", "Role", "Target Type", "Target ID", "Summary"];
    const escape = (val: string) => {
      const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = filteredLogs.map((l) => [
      formatDate(l.created_at),
      l.action,
      l.actor_name || l.actor_email || "System",
      l.actor_role || "",
      l.target_type || "",
      l.target_id || "",
      l.summary,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => escape(String(c))).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `apsconnect-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || authLoading) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-10 flex justify-center items-center min-h-[70vh]">
        <SimpleRotatingSpinner className="h-10 w-10 text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Admin Audit Log</h1>
            <p className="text-sm text-muted-foreground">
              Immutable history of maintenance toggles, semester promotions, fee updates, and sensitive changes.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 sm:flex-none"
            onClick={() => {
              setRefreshing(true);
              void loadLogs();
            }}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={handleExportCsv} disabled={filteredLogs.length === 0}>
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV
          </Button>
          <Button variant="ghost" size="sm" asChild className="w-full sm:w-auto">
            <Link href="/admin">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Dashboard
            </Link>
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl shadow-md">
        <CardHeader className="pb-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg">Activity Trail</CardTitle>
              <CardDescription>{filteredLogs.length} recorded event(s)</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search summary, actor, USN..."
                  className="pl-9"
                />
              </div>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {uniqueActions.map((act) => (
                    <SelectItem key={act} value={act}>
                      {ACTION_LABELS[act]?.label || act}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No audit events recorded yet. Actions like saving site settings, promoting semesters, or sending fee reminders will appear here automatically.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredLogs.map((log) => {
                const badge = ACTION_LABELS[log.action] || {
                  label: log.action.replace(/_/g, " "),
                  color: "bg-muted text-foreground border-border",
                };
                const isExpanded = expandedId === log.id;
                const hasMeta =
                  log.metadata && typeof log.metadata === "object" && Object.keys(log.metadata).length > 0;

                return (
                  <div
                    key={log.id}
                    className="rounded-xl border border-border/70 bg-card hover:bg-muted/30 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : log.id)}
                      className="w-full text-left p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className={`text-[11px] font-medium ${badge.color}`}>
                            {badge.label}
                          </Badge>
                          <span className="text-sm font-medium text-foreground break-words">
                            {log.summary}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <UserIcon className="h-3.5 w-3.5" />
                            {log.actor_name || log.actor_email || "System"} ({log.actor_role || "admin"})
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDate(log.created_at)}
                          </span>
                        </div>
                      </div>
                      {hasMeta && (
                        <span className="text-muted-foreground shrink-0 self-end sm:self-center">
                          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </span>
                      )}
                    </button>
                    {isExpanded && hasMeta && (
                      <div className="px-4 pb-4 pt-1 border-t border-border/50">
                        <pre className="text-xs bg-muted/60 rounded-lg p-3 overflow-x-auto text-muted-foreground">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
