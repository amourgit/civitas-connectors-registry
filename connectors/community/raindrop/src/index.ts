import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { raindropAuth } from './lib/auth';
import { raindropClient } from './lib/common/client';
import { createRaindropAction } from './lib/actions/create-raindrop';
import { getRaindropAction } from './lib/actions/get-raindrop';
import { updateRaindropAction } from './lib/actions/update-raindrop';
import { deleteRaindropAction } from './lib/actions/delete-raindrop';
import { findRaindropsAction } from './lib/actions/find-raindrops';
import { raindropAiActions } from './lib/actions/ai';
export { raindropAuth };

export const raindrop = createConnector({
  displayName: 'Raindrop',
  description:
    'Bookmark manager to save, search, and organize content from the web',
  logoUrl: 'https://cdn.activepieces.com/pieces/raindrop.png',
  categories: [ConnectorCategory.PRODUCTIVITY, ConnectorCategory.CONTENT_AND_FILES],
  auth: raindropAuth,
  authors: ['bs1tn'],
  actions: [
    createRaindropAction,
    getRaindropAction,
    updateRaindropAction,
    deleteRaindropAction,
    findRaindropsAction,
    ...raindropAiActions,
    createCustomApiCallAction({
      baseUrl: () => raindropClient.baseUrl(),
      auth: raindropAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.access_token}`,
      }),
    }),
  ],
  triggers: [],
});
