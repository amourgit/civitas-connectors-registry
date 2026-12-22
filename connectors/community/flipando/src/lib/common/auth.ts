import { ConnectorAuth } from '@civitas/connector-sdk';

export const flipandoAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Flipando API Key',
  required: true,
});
