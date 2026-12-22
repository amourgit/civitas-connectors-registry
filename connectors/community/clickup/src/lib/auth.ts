import { ConnectorAuth } from '@civitas/connector-sdk';

export const clickupAuth = ConnectorAuth.OAuth2({
  description: '',
  authUrl: 'https://app.clickup.com/api',
  tokenUrl: 'https://api.clickup.com/api/v2/oauth/token',
  required: true,
  scope: [],
});
