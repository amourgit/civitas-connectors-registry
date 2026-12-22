import { ConnectorAuth } from '@civitas/connector-sdk';

export const sevenAuth = ConnectorAuth.SecretText({
  description:
    'You can find your API key in [Developer Menu](https://app.seven.io/developer).',
  displayName: 'API key',
  required: true,
});
