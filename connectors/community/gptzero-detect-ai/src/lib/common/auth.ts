import { ConnectorAuth } from '@civitas/connector-sdk';

export const gptzeroDetectAiAuth = ConnectorAuth.SecretText({
  displayName: 'GPTZero API Key',
  description: 'https://app.gptzero.me/app/api to get your API key',
  required: true,
});
