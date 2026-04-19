import React, { ChangeEvent } from 'react';
import { DataSourcePluginOptionsEditorProps } from '@grafana/data';
import { InlineField, InlineSwitch, Input, SecretInput } from '@grafana/ui';
import { EpochOptions } from '../../types';

interface SecureJsonData {
  password?: string;
}

export type Props = DataSourcePluginOptionsEditorProps<EpochOptions, SecureJsonData>;

export function ConfigEditor(props: Props) {
  const { options, onOptionsChange } = props;
  const { jsonData, secureJsonFields } = options;

  const onUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      url: event.target.value,
    });
  };

  const onDatabaseChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      jsonData: { ...jsonData, database: event.target.value },
    });
  };

  const onUsernameChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      jsonData: { ...jsonData, username: event.target.value },
    });
  };

  const onPasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      secureJsonData: { password: event.target.value },
    });
  };

  const onResetPassword = () => {
    onOptionsChange({
      ...options,
      secureJsonData: { password: '' },
      secureJsonFields: { ...secureJsonFields, password: false },
    });
  };

  return (
    <div className="gf-form-group">
      <InlineField label="URL" labelWidth={12} tooltip="Epoch server URL">
        <Input
          value={options.url || 'http://localhost:8086'}
          placeholder="http://localhost:8086"
          onChange={onUrlChange}
          width={40}
        />
      </InlineField>

      <InlineField label="Database" labelWidth={12} tooltip="Default database to query">
        <Input
          value={jsonData.database || ''}
          placeholder="default"
          onChange={onDatabaseChange}
          width={40}
        />
      </InlineField>

      <InlineField label="Username" labelWidth={12} tooltip="Optional authentication username">
        <Input
          value={jsonData.username || ''}
          placeholder="username"
          onChange={onUsernameChange}
          width={40}
        />
      </InlineField>

      <InlineField label="Password" labelWidth={12} tooltip="Optional authentication password">
        <SecretInput
          value={secureJsonFields?.password ? '********' : ''}
          placeholder="password"
          onChange={onPasswordChange}
          onReset={onResetPassword}
          isConfigured={!!secureJsonFields?.password}
          width={40}
        />
      </InlineField>
    </div>
  );
}
