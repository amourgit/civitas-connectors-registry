import { ConnectorAuth } from '@civitas/connector-sdk';

export const kudosityAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Kudosity API Key',
  required: true,
});
