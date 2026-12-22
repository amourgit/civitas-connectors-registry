import { ConnectorAuth } from '@civitas/connector-sdk';

export const certopusAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'API key acquired from your Certopus profile',
});
