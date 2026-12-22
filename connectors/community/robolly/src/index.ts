import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { robollyAiActions } from './lib/actions/ai';
import { generateImageAction } from './lib/actions/generate-image';
import { robollyAuth } from './lib/auth';
import { robollyClient } from './lib/common/client';

export const robolly = createConnector({
  displayName: 'Robolly',
  description: 'Robolly is the all‑in‑one service for personalized image, video & PDF generation with API',

  auth: robollyAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/robolly.png',
  categories: [ConnectorCategory.MARKETING],
  authors: ['pfernandez98', 'kishanprmr', 'MoShizzle', 'abuaboud'],
  actions: [
    generateImageAction,
    ...robollyAiActions,
    createCustomApiCallAction({
      baseUrl: () => robollyClient.baseUrl(),
      auth: robollyAuth,
      props: {
        url: {
          description: `Full URL, or a path relative to ${robollyClient.baseUrl()}`,
          placeholder: '/v1/templates',
        },
      },
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
