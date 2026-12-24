import { createConnector } from '@civitas/connector-sdk';
import { orimonAuth } from './lib/common/auth';
import { sendMessage } from './lib/actions/send-message';
import { newLead } from './lib/triggers/new-lead';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const orimon = createConnector({
  requires: ['public-url'],
  displayName: 'Orimon',
  auth: orimonAuth,
  logoUrl: 'asset:logos/orimon.png',
  authors: [],
  actions: [
    sendMessage,
    createCustomApiCallAction({
      auth: orimonAuth,
      baseUrl: () => 'https://channel-connector.orimon.ai/orimon/v1',
      authMapping: async (auth) => ({
        authorization: `apiKey ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [newLead],
});
