import { ConnectorAuth } from '@civitas/connector-sdk';

export const voucheryIoAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Vouchery-io API Key',
  required: true,
});
