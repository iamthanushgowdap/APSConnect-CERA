import { ceraCache, CERA_CACHE_DURATION } from '@/lib/cera-cache';

const SHEET_ID =
  process.env.CERA_SHEET_ID || process.env.NEXT_PUBLIC_CERA_SHEET_ID || '';

/**
 * Fetches rows from a Google Sheet tab via the public gviz JSON endpoint.
 * Zero Supabase egress; results are cached in the shared `ceraCache` Map.
 */
export async function fetchSheetData(
  sheetName: string,
  forceRefresh = false
): Promise<Record<string, any>[]> {
  try {
    if (!SHEET_ID) {
      console.error('Missing Google Sheet ID (CERA_SHEET_ID)');
      return [];
    }

    const cacheKey = `sheet_${sheetName}`;
    const cachedData = ceraCache.get(cacheKey);

    if (
      !forceRefresh &&
      cachedData &&
      Date.now() - cachedData.timestamp < CERA_CACHE_DURATION
    ) {
      return cachedData.data;
    }

    const cacheBuster = Date.now();
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&headers=1&sheet=${encodeURIComponent(sheetName)}&_=${cacheBuster}`;

    const res = await fetch(url, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });

    if (!res.ok) {
      console.error(`Failed to fetch sheet ${sheetName}:`, res.status);
      return [];
    }

    const text = await res.text();
    const jsonString = text.substring(47).slice(0, -2);
    const json = JSON.parse(jsonString);

    const headers: string[] = json.table.cols.map(
      (col: any) => col.label || col.id
    );

    const rows: Record<string, any>[] = json.table.rows.map((row: any) => {
      const obj: Record<string, any> = {};
      row.c.forEach((cell: any, i: number) => {
        obj[headers[i]] = cell ? (cell.v !== null ? cell.v : '') : '';
      });
      return obj;
    });

    ceraCache.set(cacheKey, { data: rows, timestamp: Date.now() });
    return rows;
  } catch (error) {
    console.error(`Error fetching sheet ${sheetName}:`, error);
    return [];
  }
}

export interface SheetFilters {
  eq?: Record<string, any>;
}

/**
 * Fetches data from Google Sheets and applies simple equality filters.
 */
export async function getDataFromSource(
  tableName: string,
  filters: SheetFilters = {}
): Promise<Record<string, any>[]> {
  const data = await fetchSheetData(tableName);
  let filtered = data;

  if (filters.eq) {
    const entries = Object.entries(filters.eq);
    filtered = filtered.filter((row) =>
      entries.every(([field, val]) => row[field] === val)
    );
  }

  return filtered;
}
