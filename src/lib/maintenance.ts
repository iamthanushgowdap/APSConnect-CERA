export interface MaintenanceSettings {
  maintenance_students: boolean;
  maintenance_faculty: boolean;
  maintenance_alumni: boolean;
  maintenance_cera_students: boolean;
  maintenance_message: string;
  maintenance_until: string | null;
}

export const DEFAULT_MAINTENANCE_SETTINGS: MaintenanceSettings = {
  maintenance_students: false,
  maintenance_faculty: false,
  maintenance_alumni: false,
  maintenance_cera_students: false,
  maintenance_message: "",
  maintenance_until: null,
};

export function normalizeMaintenanceSettings(
  data?: Partial<Record<keyof MaintenanceSettings, unknown>> | null
): MaintenanceSettings {
  if (!data) return DEFAULT_MAINTENANCE_SETTINGS;
  return {
    maintenance_students: Boolean(data.maintenance_students),
    maintenance_faculty: Boolean(data.maintenance_faculty),
    maintenance_alumni: Boolean(data.maintenance_alumni),
    maintenance_cera_students: Boolean(data.maintenance_cera_students),
    maintenance_message:
      typeof data.maintenance_message === "string"
        ? data.maintenance_message.trim()
        : "",
    maintenance_until:
      typeof data.maintenance_until === "string" && data.maintenance_until.trim()
        ? data.maintenance_until.trim()
        : null,
  };
}

/**
 * Returns true if maintenance is currently expired based on maintenance_until.
 * If maintenance_until is null/empty or invalid, maintenance stays active until turned off manually.
 */
export function isMaintenanceExpired(
  maintenanceUntil: string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!maintenanceUntil) return false;
  const untilMs = new Date(maintenanceUntil).getTime();
  if (Number.isNaN(untilMs)) return false;
  return nowMs >= untilMs;
}

export function getActiveMaintenanceFlags(
  settings: MaintenanceSettings,
  nowMs: number = Date.now()
) {
  const expired = isMaintenanceExpired(settings.maintenance_until, nowMs);
  return {
    expired,
    students: !expired && settings.maintenance_students,
    faculty: !expired && settings.maintenance_faculty,
    alumni: !expired && settings.maintenance_alumni,
    ceraStudents: !expired && settings.maintenance_cera_students,
  };
}

export function formatCountdown(
  maintenanceUntil: string | null | undefined,
  nowMs: number = Date.now()
): string | null {
  if (!maintenanceUntil) return null;
  const diffMs = new Date(maintenanceUntil).getTime() - nowMs;
  if (Number.isNaN(diffMs) || diffMs <= 0) return null;

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function toDatetimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
