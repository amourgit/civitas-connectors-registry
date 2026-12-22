import { ConnectorAuth } from '@civitas/connector-sdk';

export const acuitySchedulingAuth = ConnectorAuth.OAuth2({
	required: true,
	authUrl: 'https://acuityscheduling.com/oauth2/authorize',
	tokenUrl: 'https://acuityscheduling.com/oauth2/token',
	scope: ['api-v1'],
});
