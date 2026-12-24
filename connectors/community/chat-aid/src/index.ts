import { createConnector } from '@civitas/connector-sdk';
import { ChatAidAuth } from './lib/common/auth';
import { addCustomSources } from './lib/actions/add-custom-sources';
import { askQuestions } from './lib/actions/ask-questions';
import { getCustomSourceById } from './lib/actions/get-custom-source-by-id';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL } from './lib/common/client';

export const chatAid = createConnector({
  displayName: 'Chat Aid',
  description: 'AI-powered assistant for your knowledge base.',
  auth: ChatAidAuth,
  logoUrl: 'asset:logos/chat-aid.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: [],
  actions: [
    addCustomSources,
    askQuestions,
    getCustomSourceById,
    createCustomApiCallAction({
      baseUrl: () => BASE_URL,
      auth: ChatAidAuth,
      authMapping: async (auth) => ({
        Authorization: `${auth}`,
      }),
    }),
  ],
  triggers: [],
});
