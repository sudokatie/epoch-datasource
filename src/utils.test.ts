import { DataSource } from './datasource';
import { EpochQuery, EpochOptions } from './types';
import { parseResponse, buildQueryString } from './utils';

describe('DataSource utils', () => {
  describe('buildQueryString', () => {
    it('builds a basic SELECT query', () => {
      const query: EpochQuery = {
        refId: 'A',
        measurement: 'cpu',
      };
      const result = buildQueryString(query, 0, 0);
      expect(result).toContain('SELECT *');
      expect(result).toContain('FROM "cpu"');
    });

    it('includes select fields when specified', () => {
      const query: EpochQuery = {
        refId: 'A',
        measurement: 'cpu',
        selectFields: 'usage, temp',
      };
      const result = buildQueryString(query, 0, 0);
      expect(result).toContain('SELECT usage, temp');
    });

    it('includes group by when specified', () => {
      const query: EpochQuery = {
        refId: 'A',
        measurement: 'cpu',
        groupBy: 'time(1m)',
      };
      const result = buildQueryString(query, 0, 0);
      expect(result).toContain('GROUP BY time(1m)');
    });

    it('includes limit when specified', () => {
      const query: EpochQuery = {
        refId: 'A',
        measurement: 'cpu',
        limit: 100,
      };
      const result = buildQueryString(query, 0, 0);
      expect(result).toContain('LIMIT 100');
    });

    it('includes time range in WHERE clause', () => {
      const query: EpochQuery = {
        refId: 'A',
        measurement: 'cpu',
      };
      const result = buildQueryString(query, 1000, 2000);
      expect(result).toContain('time >= 1000');
      expect(result).toContain('time <= 2000');
    });

    it('defaults to ORDER BY time ASC', () => {
      const query: EpochQuery = {
        refId: 'A',
        measurement: 'cpu',
      };
      const result = buildQueryString(query, 0, 0);
      expect(result).toContain('ORDER BY time ASC');
    });
  });

  describe('parseResponse', () => {
    it('returns empty array for empty response', () => {
      const result = parseResponse({ results: [] });
      expect(result).toEqual([]);
    });

    it('returns empty array for response with no series', () => {
      const result = parseResponse({
        results: [{ statement_id: 0 }],
      });
      expect(result).toEqual([]);
    });

    it('parses series with columns and values', () => {
      const response = {
        results: [
          {
            statement_id: 0,
            series: [
              {
                name: 'cpu',
                columns: ['time', 'usage'],
                values: [
                  ['2024-01-01T00:00:00Z', 45.2],
                  ['2024-01-01T00:01:00Z', 52.1],
                ],
              },
            ],
          },
        ],
      };
      const result = parseResponse(response);
      expect(result.length).toBe(1);
      expect(result[0].columns).toEqual(['time', 'usage']);
      expect(result[0].values.length).toBe(2);
    });
  });
});
