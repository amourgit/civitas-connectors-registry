import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { mailjetAiActions } from './lib/actions/ai';
import { sendEmailAction } from './lib/actions/send-email';
import { mailjetAuth } from './lib/auth';
import { mailjetClient } from './lib/common/client';

export const mailjet = createConnector({
  displayName: 'Mailjet',
  description: 'Email delivery service for sending transactional and marketing emails',
  auth: mailjetAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/mailjet.svg',
  categories: [ConnectorCategory.COMMUNICATION],
  authors: ['christian-schab', 'Talaljaber'],
  actions: [
    sendEmailAction,
    ...mailjetAiActions,
    createCustomApiCallAction({
      auth: mailjetAuth,
      baseUrl: () => mailjetClient.baseUrl(),
      props: {
        url: {
          description: `Full URL, or a path relative to ${mailjetClient.baseUrl()}`,
          placeholder: '/v3/REST/contact',
        },
      },
      authMapping: async (auth) => ({
        Authorization: `Basic ${Buffer.from(`${auth.username}:${auth.password}`).toString('base64')}`,
      }),
    }),
  ],
  triggers: []
});
