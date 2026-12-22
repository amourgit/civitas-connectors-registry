import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { recallAiAuth } from './lib/common/auth';
import { createBot } from './lib/actions/create-bot';
import { retrieveBot } from './lib/actions/retrieve-bot';
import { sendChatMessage } from './lib/actions/send-chat-message';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const recallAi = createConnector({
  displayName: 'Recall.ai',
  auth: recallAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/recall-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['sanket-a11y'],
  actions: [
    createBot,
    retrieveBot,
    sendChatMessage,
    createCustomApiCallAction({
      auth: recallAiAuth,
      baseUrl: (auth) => {
        return `${(auth)?.props.server as string}/api/v1`;
      },
      authMapping: async (auth) => {
        return {
          Authorization: `${auth.props.api_key}`,
        };
      },
    }),
  ],
  triggers: [],
});
