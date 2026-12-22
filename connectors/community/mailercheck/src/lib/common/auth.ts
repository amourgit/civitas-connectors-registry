import { ConnectorAuth } from '@civitas/connector-sdk';

export const mailercheckAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Mailercheck API Key',
  required: true,
});
