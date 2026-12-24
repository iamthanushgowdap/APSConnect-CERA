"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { SupabaseStorage } from '@/lib/supabase-storage';

export function StorageInitializer() {
  const pathname = usePathname();
  const isPublicShowcase =
    pathname === '/' ||
    pathname === '/apsconnect' ||
    pathname === '/departments' ||
    Boolean(pathname?.startsWith('/departments/')) ||
    pathname === '/naac';

  useEffect(() => {
    if (isPublicShowcase) return;
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    SupabaseStorage.initializeBucket().catch(error => {
      console.warn('Storage initialization failed, continuing:', error instanceof Error ? error.message : String(error));
    });
  }, [isPublicShowcase]);

  return null;
}
