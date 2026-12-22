import { ConnectorAuth } from '@civitas/connector-sdk';

export const veroAuth = ConnectorAuth.SecretText({
  displayName: 'Auth Token',
  description: 'Vero auth token',
  required: true,
});
