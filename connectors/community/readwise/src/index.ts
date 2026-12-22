import { createConnector } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { readwiseAuth } from './lib/common/auth';
import { READWISE_BASE_URL } from './lib/common/client';
import { getHighlights } from './lib/actions/get-highlights';
import { createHighlight } from './lib/actions/create-highlight';
import { newHighlight } from './lib/triggers/new-highlight';

export const readwise = createConnector({
  displayName: 'Readwise',
  description:
    'Save and retrieve your highlights from Readwise — your reading notes, all in one place.',
  logoUrl: 'https://cdn.activepieces.com/pieces/readwise.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ['tosh2308'],
  auth: readwiseAuth,
  actions: [
    getHighlights,
    createHighlight,
    createCustomApiCallAction({
      baseUrl: () => READWISE_BASE_URL,
      auth: readwiseAuth,
      authMapping: async (auth) => ({
        Authorization: `Token ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [newHighlight],
});

export { readwiseAuth };
