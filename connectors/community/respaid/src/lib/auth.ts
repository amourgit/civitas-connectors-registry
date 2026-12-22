import { ConnectorAuth } from '@civitas/connector-sdk';

export const respaidAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'You can find API Key in your Respaid account',
});
