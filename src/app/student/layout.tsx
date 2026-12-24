"use client";

import type { ReactNode } from "react";
import { MaintenanceGate } from "@/components/layout/maintenance-gate";

export default function StudentDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1">
        <main className="flex-1 p-4 sm:p-6 md:p-8">
          <MaintenanceGate scope="student">{children}</MaintenanceGate>
        </main>
      </div>
    </div>
  );
}
