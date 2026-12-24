import { createConnector } from '@civitas/connector-sdk';
import { sendMessage } from './lib/actions/send-message';
import { formSubmission } from './lib/triggers/form-submission';
import { chatsistantAuth } from './lib/common/auth';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const chatsistant = createConnector({
  requires: ['public-url'],
  displayName: 'Chatsistant',
  auth: chatsistantAuth,
  logoUrl: 'asset:logos/chatsistant.png',
  authors: [],
  actions: [
    sendMessage,
    createCustomApiCallAction({
      baseUrl: () => 'https://app.chatsistant.com/api/v1',
      auth: chatsistantAuth,
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth}`,
        };
      },
    }),
  ],
  triggers: [formSubmission],
});
