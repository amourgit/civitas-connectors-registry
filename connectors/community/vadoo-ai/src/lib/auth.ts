import { ConnectorAuth } from '@civitas/connector-sdk';

export const vadooAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: `You can create API key from [Profile Settings](https://ai.vadoo.tv/profile).`,
});
