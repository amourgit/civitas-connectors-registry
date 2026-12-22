import { ConnectorAuth } from '@civitas/connector-sdk';

export const heymarketSmsAuth = ConnectorAuth.SecretText({
  displayName: 'Heymarket API Key',
  description:
    'Enter your Heymarket API Key. You can find it in your Heymarket account settings.',
  required: true,
});
