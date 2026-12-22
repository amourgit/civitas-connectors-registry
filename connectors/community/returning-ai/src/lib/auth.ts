import { ConnectorAuth } from '@civitas/connector-sdk';

export const returningAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: `To get your API key:
1. Open your community admin.
2. Go to **Settings > Integration > API Keys**.
3. Create a key and paste it here.`,
});
