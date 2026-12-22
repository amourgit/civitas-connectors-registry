import { createConnector } from '@civitas/connector-sdk';
import { mailercheckAuth } from './lib/common/auth';
import { verifyAnEmailAddress } from './lib/actions/verify-an-email-address';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const mailercheck = createConnector({
  displayName: 'Mailercheck',
  auth: mailercheckAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/mailercheck.png',
  categories: [ConnectorCategory.SALES_AND_CRM],
  description:
    'MailerCheck is an easy-to-use email and campaign analysis tool. Anyone using an email service provider can keep their email lists clean and their campaigns deliverable.',
  authors: ['sanket-a11y'],
  actions: [
    verifyAnEmailAddress,
    createCustomApiCallAction({
      auth: mailercheckAuth,
      baseUrl: () => 'https://app.mailercheck.com/api',
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
