import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL, cometApiAuth } from './lib/common/auth';
import { askCometApiAction } from './lib/actions/ask-cometapi';

export const cometapi = createConnector({
  displayName: 'CometAPI',
  description:
    'Access multiple AI models through CometAPI - unified interface for GPT, Claude, Gemini, and more.',
  auth: cometApiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/cometapi.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['TensorNull'],
  actions: [
    askCometApiAction,
    createCustomApiCallAction({
      baseUrl: () => BASE_URL,
      auth: cometApiAuth,
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [],
});
