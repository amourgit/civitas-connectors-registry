import { ConnectorAuth } from '@civitas/connector-sdk';

export const neverbounceAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Your Neverbounce API Key. Get it from https://neverbounce.com/',
  required: true,
});
