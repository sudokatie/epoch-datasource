import { DataQuery, DataSourceJsonData } from '@grafana/data';

export interface EpochQuery extends DataQuery {
  queryText?: string;
  measurement?: string;
  selectFields?: string;
  tagFilters?: Record<string, string>;
  groupBy?: string;
  orderBy?: string;
  limit?: number;
}

export interface EpochOptions extends DataSourceJsonData {
  url?: string;
  database?: string;
  username?: string;
  password?: string;
}
