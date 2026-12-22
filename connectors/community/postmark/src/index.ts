import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';

import { getDeliveryStats } from './lib/actions/get-delivery-stats';
import { getEmailBounces } from './lib/actions/get-bounces';
import { sendEmail } from './lib/actions/send-email';
import { sendEmailWithTemplate } from './lib/actions/send-email-with-template';
import { postmarkAuth } from './lib/auth';

export const postmark = createConnector({
  displayName: 'Postmark',
  description:
    'Transactional email platform for sending email, templates, and retrieving delivery and bounce insights.',
  logoUrl: 'https://cdn.activepieces.com/pieces/postmark.png',
  authors: ['Harmatta','Angelebeats'],
  categories: [ConnectorCategory.COMMUNICATION, ConnectorCategory.MARKETING],
  auth: postmarkAuth,
  actions: [
    sendEmail,
    sendEmailWithTemplate,
    getEmailBounces,
    getDeliveryStats,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.postmarkapp.com',
      auth: postmarkAuth,
      authMapping: async (auth) => ({
        'X-Postmark-Server-Token': auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});
