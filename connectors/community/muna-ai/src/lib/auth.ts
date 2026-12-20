import { PieceAuth } from '@civitas/connector-sdk';

export const munaAiAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description:
    'Go to [Muna Settings → Developer](https://muna.ai/settings/developer) to generate an access key.',
  required: true,
});
