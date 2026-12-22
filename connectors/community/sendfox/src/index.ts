import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { createContactAction } from './lib/actions/create-contact';
import { createListAction } from './lib/actions/create-list';
import { sendfoxAiActions } from './lib/actions/ai';
import { unsubscribeContactAction } from './lib/actions/unsubscribe-contact';
import { sendfoxAuth } from './lib/auth';
import { sendfoxClient } from './lib/common/client';

export const sendfox = createConnector({
  displayName: 'SendFox',
  description: 'Email marketing made simple',

  auth: sendfoxAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/sendfox.png',
  categories: [ConnectorCategory.MARKETING],
  authors: ['Salem-Alaa', 'kishanprmr', 'MoShizzle', 'abuaboud'],
  actions: [
    createListAction,
    unsubscribeContactAction,
    createContactAction,
    ...sendfoxAiActions,
    createCustomApiCallAction({
      baseUrl: () => sendfoxClient.baseUrl(),
      auth: sendfoxAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
      props: {
        url: {
          description: `Full URL, or a path relative to ${sendfoxClient.baseUrl()}`,
          placeholder: '/contacts',
        },
      },
    }),
  ],
  triggers: [],
});
