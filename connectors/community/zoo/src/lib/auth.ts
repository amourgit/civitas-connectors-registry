import { ConnectorAuth } from '@civitas/connector-sdk';

export const zooAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Your Zoo API Key (Bearer Token).',
});
