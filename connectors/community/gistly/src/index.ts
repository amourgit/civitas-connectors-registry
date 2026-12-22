import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { getTranscriptAction } from './lib/actions/get-transcript';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { httpClient, HttpMethod } from '@civitas/connector-common';
import { gistlyConfig } from './lib/config';

const markdownDescription = `
To obtain your free Gistly API Key, sign up at [Gistly](https://gist.ly/youtube-transcript-api) and then copy the key available in the [dashboard](https://api-portal.gist.ly/).
`;

export const gistlyAuth = ConnectorAuth.SecretText({
  description: markdownDescription,
  displayName: 'API Key',
  required: true,
  validate: async (auth) => {
    try {
      await httpClient.sendRequest({
        method: HttpMethod.GET,
        url: `${gistlyConfig.baseUrl}/health`,
        headers: {
          [gistlyConfig.accessTokenHeaderKey]: auth.auth,
        },
      });
      return {
        valid: true,
      };
    } catch (e) {
      return {
        valid: false,
        error: 'Invalid API Key.',
      };
    }
  },
});

export const gistly = createConnector({
  displayName: 'Gistly',
  auth: gistlyAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/gistly.svg',
  authors: ['rafalzawadzki'],
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE, ConnectorCategory.DEVELOPER_TOOLS, ConnectorCategory.CONTENT_AND_FILES],
  description: 'The Gistly API now lives at Supadata. Use the Supadata piece instead.',
  deprecated: true,
  actions: [getTranscriptAction],
  triggers: [],
}); 