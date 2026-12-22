import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { captureScreenshot } from './lib/actions/capture-screenshot';
import { ConnectorCategory } from '@civitas/connector-sdk';
import {
  createCustomApiCallAction,
  httpClient,
  HttpMethod,
} from '@civitas/connector-common';
import { peekshotAuth } from './lib/auth';

export const peekshot = createConnector({
  displayName: 'PeekShot',
  auth: peekshotAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/peekshot.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ['balwant1707'],
  actions: [
    captureScreenshot,
    createCustomApiCallAction({
      auth: peekshotAuth,
      baseUrl: () => 'https://api.peekshot.com/api/v1',
      authMapping: async (auth) => {
        return {
          'x-api-key': auth.secret_text,
        };
      },
    }),
  ],
  triggers: [],
});
