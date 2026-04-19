import {
  DataSourceInstanceSettings,
  DataQueryRequest,
  DataQueryResponse,
  MutableDataFrame,
  FieldType,
} from '@grafana/data';
import { DataSourceWithBackend } from '@grafana/runtime';
import { EpochQuery, EpochOptions } from './types';

export class DataSource extends DataSourceWithBackend<EpochQuery, EpochOptions> {
  url?: string;

  constructor(instanceSettings: DataSourceInstanceSettings<EpochOptions>) {
    super(instanceSettings);
    this.url = instanceSettings.url;
  }

  async query(options: DataQueryRequest<EpochQuery>): Promise<DataQueryResponse> {
    const { range, targets } = options;

    if (!range) {
      return { data: [] };
    }

    const queries = targets.filter((t) => !t.hide && t.queryText);

    if (queries.length === 0) {
      return { data: [] };
    }

    const results = await Promise.all(
      queries.map((target) => this.runQuery(target, range))
    );

    return { data: results };
  }

  private async runQuery(
    target: EpochQuery,
    range: { from: import('@grafana/data').DateTime; to: import('@grafana/data').DateTime }
  ): Promise<MutableDataFrame> {
    const fromNs = range.from.valueOf() * 1_000_000;
    const toNs = range.to.valueOf() * 1_000_000;

    const query = this.buildQuery(target, fromNs, toNs);

    try {
      const response = await this.doRequest(query);
      return this.parseResponse(target, response);
    } catch (err) {
      const frame = new MutableDataFrame({
        refId: target.refId,
        fields: [],
      });
      return frame;
    }
  }

  private buildQuery(target: EpochQuery, fromNs: number, toNs: number): string {
    let q = `SELECT ${target.selectFields || '*'}`;

    if (target.measurement) {
      q += ` FROM "${target.measurement}"`;
    }

    const conditions: string[] = [];

    if (target.tagFilters) {
      for (const [key, value] of Object.entries(target.tagFilters)) {
        conditions.push(`"${key}" = '${value}'`);
      }
    }

    conditions.push(`time >= ${fromNs}`);
    conditions.push(`time <= ${toNs}`);

    if (conditions.length > 0) {
      q += ` WHERE ${conditions.join(' AND ')}`;
    }

    if (target.groupBy) {
      q += ` GROUP BY ${target.groupBy}`;
    }

    if (target.orderBy) {
      q += ` ORDER BY ${target.orderBy}`;
    } else {
      q += ' ORDER BY time ASC';
    }

    if (target.limit) {
      q += ` LIMIT ${target.limit}`;
    }

    return q;
  }

  private async doRequest(query: string): Promise<EpochApiResponse> {
    const res = await this.post<EpochApiResponse>('/query', {
      q: query,
      db: this.getInstanceSettings().jsonData.database || 'default',
    });
    return res;
  }

  private parseResponse(target: EpochQuery, response: EpochApiResponse): MutableDataFrame {
    const frame = new MutableDataFrame({
      refId: target.refId,
    });

    if (!response.results || response.results.length === 0) {
      return frame;
    }

    const result = response.results[0];
    if (!result.series || result.series.length === 0) {
      return frame;
    }

    for (const series of result.series) {
      const fields: Array<{ name: string; type: FieldType }> = [];

      for (const col of series.columns) {
        if (col === 'time') {
          fields.push({ name: 'time', type: FieldType.time });
        } else {
          fields.push({ name: col, type: FieldType.number });
        }
      }

      const seriesFrame = new MutableDataFrame({
        refId: target.refId,
        name: series.name || target.measurement || 'epoch',
        fields,
      });

      for (const row of series.values) {
        const values: Record<string, unknown> = {};
        for (let i = 0; i < series.columns.length; i++) {
          const col = series.columns[i];
          let val = row[i];

          if (col === 'time' && typeof val === 'string') {
            val = new Date(val).getTime();
          } else if (typeof val === 'string') {
            val = parseFloat(val);
            if (isNaN(val as number)) {
              val = null;
            }
          }

          values[col] = val;
        }
        seriesFrame.add(values);
      }

      return seriesFrame;
    }

    return frame;
  }

  async testDatasource(): Promise<{ status: string; message: string }> {
    try {
      const res = await this.get('/ping');
      return {
        status: 'success',
        message: 'Data source is working',
      };
    } catch (err) {
      return {
        status: 'error',
        message: `Connection failed: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }
}

interface EpochApiResponse {
  results: Array<{
    statement_id: number;
    series?: Array<{
      name?: string;
      tags?: Record<string, string>;
      columns: string[];
      values: unknown[][];
    }>;
    error?: string;
  }>;
}
