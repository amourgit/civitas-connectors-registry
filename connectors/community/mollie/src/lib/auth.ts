import { ConnectorAuth } from '@civitas/connector-sdk';

export const mollieAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Enter your Mollie API key (starts with live_ or test_)',
  required: true,
});
