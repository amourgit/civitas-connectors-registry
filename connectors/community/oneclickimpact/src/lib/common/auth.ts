import { ConnectorAuth } from '@civitas/connector-sdk';

export const oneclickimpactAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'API Key for authenticating with 1ClickImpact',
  required: true,
});
