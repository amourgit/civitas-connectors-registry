import { ConnectorAuth } from '@civitas/connector-sdk';

export const billplzAuth = ConnectorAuth.SecretText({
  displayName: 'API Secret Key',
  description: 'Enter your Billplz API Secret Key. You can find this in your Billplz account settings.',
  required: true,
});
