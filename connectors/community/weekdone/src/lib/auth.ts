import { ConnectorAuth } from '@civitas/connector-sdk';

export const weekdoneAuth = ConnectorAuth.OAuth2({
  required: true,
  authUrl: 'https://weekdone.com/oauth_authorize',
  tokenUrl: 'https://weekdone.com/oauth_token',
  scope: [],
});
