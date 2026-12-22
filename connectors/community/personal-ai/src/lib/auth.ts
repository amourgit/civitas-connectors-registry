import { ConnectorAuth } from '@civitas/connector-sdk';

export const personalAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'API Key for authentication',
  required: true,
})
