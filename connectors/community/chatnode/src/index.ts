import { createConnector } from '@civitas/connector-sdk';
import { chatnodeAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { askChatbotAction } from './lib/actions/ask-chatbot';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL } from './lib/common/constants';

export const chatnode = createConnector({
  displayName: 'ChatNode',
  auth: chatnodeAuth,
  logoUrl: 'asset:logos/chatnode.png',
  categories: [
    ConnectorCategory.ARTIFICIAL_INTELLIGENCE,
    ConnectorCategory.PRODUCTIVITY,
  ],
  authors: [],
  actions: [
    askChatbotAction,
    createCustomApiCallAction({
      auth: chatnodeAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [],
});
