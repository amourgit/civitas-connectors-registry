import { createPiece } from '@civitas/connector-sdk';
import { generateText } from './lib/actions/generate-text';
import { cohereAuth } from './lib/auth';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const cohere = createPiece({
  displayName: 'Cohere',
  description: 'Generate text using Cohere AI language models',
  auth: cohereAuth,
  minimumSupportedRelease: '0.88.2',
  logoUrl:
    'https://cdn.activepieces.com/pieces/cohere.png',
  authors: ['AhmadTash'],
  actions: [generateText,
    createCustomApiCallAction({
      auth: cohereAuth,
      props: {
        url: {
          description: 'Full URL, or a path relative to https://api.cohere.com/v2',
          placeholder: '/chat',
        },
      },
      baseUrl: () => 'https://api.cohere.com/v2',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth!.secret_text}`,
        };
      },
    })
  ],
  triggers: [],
});
