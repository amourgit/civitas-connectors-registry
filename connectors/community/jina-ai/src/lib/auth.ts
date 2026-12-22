import { ConnectorAuth } from '@civitas/connector-sdk';

export const jinaAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Get your API key from the [Jina AI dashboard](https://jina.ai/api-dashboard).',
  required: true,
})
