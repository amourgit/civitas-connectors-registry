import { ConnectorAuth } from '@civitas/connector-sdk';

export const greenptAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description:
    'Create a key at https://account.greenpt.ai/api/keys (needs an active subscription).',
  required: true,
});
