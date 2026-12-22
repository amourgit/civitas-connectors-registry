import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { validateEmail } from './lib/actions/validate-email';
import { validatedMailsAuth } from './lib/common/auth';

export const validatedmails = createConnector({
  displayName: 'ValidatedMails',
  auth: validatedMailsAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/validatedmails.png',
  categories: [ConnectorCategory.COMMUNICATION],
  description:
    'ValidatedMails validates email addresses in real time and returns status, score, and domain-level deliverability signals.',
  authors: ['fatiht8a'],
  actions: [
    validateEmail,
    createCustomApiCallAction({
      auth: validatedMailsAuth,
      baseUrl: () => 'https://api.validatedmails.com',
      authLocation: 'headers',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [],
});
