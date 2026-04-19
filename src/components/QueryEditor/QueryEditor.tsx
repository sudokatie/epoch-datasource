import React, { ChangeEvent, useCallback } from 'react';
import { QueryEditorProps } from '@grafana/data';
import { InlineField, Input, Select, TextArea } from '@grafana/ui';
import { DataSource } from '../../datasource';
import { EpochQuery, EpochOptions } from '../../types';

type Props = QueryEditorProps<DataSource, EpochQuery, EpochOptions>;

const measurementOptions = [
  { label: 'Custom', value: '' },
];

const limitOptions = [
  { label: 'No limit', value: 0 },
  { label: '100', value: 100 },
  { label: '500', value: 500 },
  { label: '1000', value: 1000 },
  { label: '5000', value: 5000 },
  { label: '10000', value: 10000 },
];

export function QueryEditor({ query, onChange, onRunQuery }: Props) {
  const onQueryTextChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      onChange({ ...query, queryText: event.target.value });
    },
    [query, onChange]
  );

  const onMeasurementChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({ ...query, measurement: event.target.value });
    },
    [query, onChange]
  );

  const onSelectFieldsChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({ ...query, selectFields: event.target.value });
    },
    [query, onChange]
  );

  const onGroupByChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({ ...query, groupBy: event.target.value });
    },
    [query, onChange]
  );

  const onLimitChange = useCallback(
    (value: { label: string; value: number } | null) => {
      onChange({ ...query, limit: value?.value ?? 0 });
    },
    [query, onChange]
  );

  const { queryText, measurement, selectFields, groupBy, limit } = query;

  return (
    <div className="gf-form-group">
      <InlineField label="Measurement" labelWidth={12} grow>
        <Input
          value={measurement || ''}
          placeholder="cpu"
          onChange={onMeasurementChange}
          width={40}
        />
      </InlineField>

      <InlineField label="Select" labelWidth={12} grow tooltip="Fields to select (default: *)">
        <Input
          value={selectFields || ''}
          placeholder="*"
          onChange={onSelectFieldsChange}
          width={40}
        />
      </InlineField>

      <InlineField label="Group By" labelWidth={12} grow>
        <Input
          value={groupBy || ''}
          placeholder="time(1m)"
          onChange={onGroupByChange}
          width={40}
        />
      </InlineField>

      <InlineField label="Limit" labelWidth={12}>
        <Select
          value={limit ?? 0}
          options={limitOptions}
          onChange={onLimitChange}
          width={20}
        />
      </InlineField>

      <InlineField label="Raw Query" labelWidth={12} grow tooltip="Override the visual query builder with a raw Epoch query">
        <TextArea
          value={queryText || ''}
          placeholder="SELECT * FROM cpu WHERE time > now() - 1h"
          onChange={onQueryTextChange}
          rows={3}
          width={40}
        />
      </InlineField>
    </div>
  );
}
