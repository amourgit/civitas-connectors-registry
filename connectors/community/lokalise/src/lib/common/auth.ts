import { ConnectorAuth } from '@civitas/connector-sdk';

export const lokaliseAuth = ConnectorAuth.SecretText({
  displayName: 'API Token',
  description:
    'Lokalise API Token. You can generate one from your Lokalise account.',
  required: true,
});
