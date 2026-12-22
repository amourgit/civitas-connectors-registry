import { ConnectorAuth } from '@civitas/connector-sdk';

export const ticktickAuth = ConnectorAuth.OAuth2({
	authUrl: 'https://ticktick.com/oauth/authorize',
	tokenUrl: 'https://ticktick.com/oauth/token',
	required: true,
	scope: ['tasks:read', 'tasks:write'],
});
