import { ConnectorAuth } from '@civitas/connector-sdk';

export const weekdoneAuth = ConnectorAuth.OAuth2({
  description: 'Weekdone OAuth2 Authentication',
  authUrl: 'https://weekdone.com/oauth_authorize',
  tokenUrl: 'https://weekdone.com/oauth_token',
  required: true,
  scope: [],
});
