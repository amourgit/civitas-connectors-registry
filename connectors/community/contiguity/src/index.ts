import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { sendText } from './lib/actions/send/text';
import { send_iMessage } from './lib/actions/send/imessage';

export const contiguityAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Authenticate with the Contiguity API using a revocable key. Create one at console.contiguity.com/dashboard/tokens',
});

export const contiguity = createConnector({
  displayName: 'Contiguity',
  description: 'Communications for what you\'re building',
  auth: contiguityAuth,
  logoUrl: 'asset:logos/contiguity.png',
  authors: [],
  categories: [ConnectorCategory.MARKETING],
  actions: [
    sendText,
    send_iMessage,
    createCustomApiCallAction({
            baseUrl: () => 'https://api.contiguity.com',
            auth: contiguityAuth,
            authMapping: async (auth) => ({
                authorization: `Bearer ${auth}`,
            }),
            props: {
                url: {
                    description: 'Full URL, or a path relative to https://api.contiguity.com',
                    placeholder: '/send/text',
                },
            },
    }),
  ],
  triggers: [],
});
