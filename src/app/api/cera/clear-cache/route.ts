import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';
import { ceraCache, clearCeraCache } from '@/lib/cera-cache';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request, ['admin', 'faculty']);
    if (!auth.ok) {
      return auth.response;
    }

    const clearedEntries = clearCeraCache();

    return NextResponse.json({
      success: true,
      message: `CERA cache cleared (${clearedEntries} entries removed).`,
      clearedEntries,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error clearing cache:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to clear cache',
        error: error?.message || 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ['admin', 'faculty']);
  if (!auth.ok) {
    return auth.response;
  }

  return NextResponse.json({
    message: 'CERA Cache Status',
    cachedEntries: ceraCache.size,
    usage: {
      method: 'POST',
      endpoint: '/api/cera/clear-cache',
    },
  });
}
