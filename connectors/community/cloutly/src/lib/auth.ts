import { ConnectorAuth } from '@civitas/connector-sdk';

export const cloutlyAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Please enter the API Key obtained from Cloutly.',
});
