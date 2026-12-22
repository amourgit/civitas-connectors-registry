import { ConnectorAuth } from '@civitas/connector-sdk';

export const rapidTextAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: `You can obtain your API key from [Dashboard Settings](app.rapidtextai.com).`,
  required: true,
});
