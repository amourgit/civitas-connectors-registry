import { ConnectorAuth } from '@civitas/connector-sdk';

export const skyprepAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Skyprep API Key',
  required: true,
});
