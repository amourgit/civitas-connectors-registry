import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { sendSMSAction } from './lib/actions/send-sms.action';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { listMessages } from './lib/actions/list-messages';
import { birdAuth, BirdAuthValue } from './lib/auth';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const messagebird = createConnector({
  displayName: 'MessageBird',
  description: 'Unified CRM for Marketing, Service & Payments',
  auth: birdAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/messagebird.png',
  categories: [ConnectorCategory.MARKETING, ConnectorCategory.COMMUNICATION],
  authors: ['kishanprmr', 'geekyme','prasanna2000-max'],
  actions: [
    sendSMSAction,
    listMessages,
    createCustomApiCallAction({
      baseUrl: (auth)=> {
        return auth ? 'https://api.bird.com/workspaces/' + (auth.props as BirdAuthValue).workspaceId : '';
      },
      auth: birdAuth,
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${(auth.props as BirdAuthValue).apiKey}`,
        };
      }
    }),
  ],
  triggers: [],
});
