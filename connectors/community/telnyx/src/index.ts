import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { telnyxAuth } from './lib/auth';
import { sendSmsAction } from './lib/actions/send-sms';
import { makeCallAction } from './lib/actions/make-call';
import { messageReceivedTrigger } from './lib/triggers/message-received';

export const telnyx = createConnector({
  requires: ['public-url'],
  displayName: 'Telnyx',
  description:
    'Telecom API platform for SMS messaging, voice calls, and messaging webhooks.',
  logoUrl: 'asset:logos/telnyx.png',
  categories: [ConnectorCategory.COMMUNICATION, ConnectorCategory.DEVELOPER_TOOLS],
  auth: telnyxAuth,
  authors: [],
  actions: [
    sendSmsAction,
    makeCallAction,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.telnyx.com/v2',
      props: {
        url: {
          description:
            'Full URL, or a path relative to https://api.telnyx.com/v2',
          placeholder: '/phone_numbers',
        },
      },
      auth: telnyxAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [messageReceivedTrigger],
});
