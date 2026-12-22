import { ConnectorAuth } from '@civitas/connector-sdk';

export const munaAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description:
    'Go to [Muna Settings → Developer](https://muna.ai/settings/developer) to generate an access key.',
  required: true,
});
