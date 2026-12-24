"use client";

import type { ReactNode } from "react";
import { MaintenanceGate } from "@/components/layout/maintenance-gate";

export default function CeraLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <MaintenanceGate scope="cera">{children}</MaintenanceGate>;
}
