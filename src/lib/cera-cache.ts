/**
 * Shared in-process cache for CERA Google Sheets / query responses.
 * Note: In serverless deployments, each instance maintains its own Map;
 * for multi-instance consistency, replace with Redis/Upstash.
 */
const globalForCeraCache = globalThis as typeof globalThis & {
  __ceraCache?: Map<string, { data: any; timestamp: number }>;
};

export const ceraCache: Map<string, { data: any; timestamp: number }> =
  globalForCeraCache.__ceraCache ?? new Map();

globalForCeraCache.__ceraCache = ceraCache;

export const CERA_CACHE_DURATION = 10 * 1000; // 10 seconds

export function clearCeraCache(): number {
  const clearedCount = ceraCache.size;
  ceraCache.clear();
  return clearedCount;
}
