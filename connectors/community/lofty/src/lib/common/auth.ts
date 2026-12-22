import { ConnectorAuth } from '@civitas/connector-sdk';

export const loftyAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'API Key for Lofty',
  required: true,
});
