import { ConnectorAuth } from '@civitas/connector-sdk';
import { httpClient, HttpMethod } from '@civitas/connector-common';
import { GITLAB_API_BASE } from './common/constants';

export const gitlabAuth = ConnectorAuth.OAuth2({
  required: true,
  authUrl: 'https://gitlab.com/oauth/authorize',
  tokenUrl: 'https://gitlab.com/oauth/token',
  scope: ['api', 'read_user'],
  getConnectionIdentifier: async ({ auth }) => {
    try {
      const response = await httpClient.sendRequest<{
        email?: string;
        username?: string;
      }>({
        method: HttpMethod.GET,
        url: `${GITLAB_API_BASE}/user`,
        headers: { Authorization: `Bearer ${auth.access_token}` },
        timeout: 5000,
      });
      return response.body.email || response.body.username || undefined;
    } catch {
      return undefined;
    }
  },
});
