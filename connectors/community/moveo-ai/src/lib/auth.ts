import { ConnectorAuth } from '@civitas/connector-sdk';

export const moveoAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Generate an API key in Deploy → Developer Tools → API Keys.',
  required: true,
});
