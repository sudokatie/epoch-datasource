import { EpochQuery } from './types';

export function buildQueryString(
  query: EpochQuery,
  fromNs: number,
  toNs: number
): string {
  let q = `SELECT ${query.selectFields || '*'}`;

  if (query.measurement) {
    q += ` FROM "${query.measurement}"`;
  }

  const conditions: string[] = [];

  if (query.tagFilters) {
    for (const [key, value] of Object.entries(query.tagFilters)) {
      conditions.push(`"${key}" = '${value}'`);
    }
  }

  conditions.push(`time >= ${fromNs}`);
  conditions.push(`time <= ${toNs}`);

  if (conditions.length > 0) {
    q += ` WHERE ${conditions.join(' AND ')}`;
  }

  if (query.groupBy) {
    q += ` GROUP BY ${query.groupBy}`;
  }

  if (query.orderBy) {
    q += ` ORDER BY ${query.orderBy}`;
  } else {
    q += ' ORDER BY time ASC';
  }

  if (query.limit && query.limit > 0) {
    q += ` LIMIT ${query.limit}`;
  }

  return q;
}

interface EpochSeries {
  name?: string;
  tags?: Record<string, string>;
  columns: string[];
  values: unknown[][];
}

interface ParsedSeries {
  name: string;
  columns: string[];
  values: unknown[][];
  tags?: Record<string, string>;
}

export function parseResponse(response: {
  results: Array<{
    statement_id: number;
    series?: EpochSeries[];
    error?: string;
  }>;
}): ParsedSeries[] {
  const allSeries: ParsedSeries[] = [];

  if (!response.results || response.results.length === 0) {
    return allSeries;
  }

  for (const result of response.results) {
    if (!result.series) {
      continue;
    }

    for (const series of result.series) {
      allSeries.push({
        name: series.name || 'unknown',
        columns: series.columns,
        values: series.values,
        tags: series.tags,
      });
    }
  }

  return allSeries;
}
