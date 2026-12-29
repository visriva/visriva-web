/** Shared, serializable report types and calculations. No credentials or database access. */
export type SeoKeyword = {
  keyword: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number | null;
};

export type SeoSnapshot = {
  date: string;
  keywords: number;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number | null;
};

export type SeoReport = {
  latestDate: string | null;
  selectedDate: string | null;
  history: SeoSnapshot[];
  rows: SeoKeyword[];
};

export function summarizeSnapshot(date: string, rows: SeoKeyword[]): SeoSnapshot {
  let clicks = 0;
  let impressions = 0;
  let positions = 0;
  let rankedImpressions = 0;
  for (const row of rows) {
    clicks += row.clicks;
    impressions += row.impressions;
    if (row.position !== null && row.impressions > 0) {
      positions += row.position * row.impressions;
      rankedImpressions += row.impressions;
    }
  }
  return {
    date,
    keywords: rows.length,
    clicks,
    impressions,
    ctr: impressions > 0 ? clicks / impressions : 0,
    position: rankedImpressions > 0 ? positions / rankedImpressions : null,
  };
}

export function snapshotStart(latestDate: string): string {
  const first = new Date(latestDate + "T00:00:00Z");
  first.setUTCDate(first.getUTCDate() - 29);
  return first.toISOString().slice(0, 10);
}
