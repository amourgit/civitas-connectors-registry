import { createConnector } from '@civitas/connector-sdk';

import { neverbounceAuth } from './lib/common/auth';

import { createCustomApiCallAction } from '@civitas/connector-common';
import { verifyEmailAddress } from './lib/actions/verify-email-address';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const neverbounce = createConnector({
  displayName: 'NeverBounce',
  auth: neverbounceAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/neverbounce.png',
  categories: [ConnectorCategory.COMMUNICATION],
  description:
    'NeverBounce is an email verification service that improves deliverability and helps businesses adhere to strict deliverability guidelines.',
  authors: ['sanket-a11y'],
  actions: [
    verifyEmailAddress,
    createCustomApiCallAction({
      auth: neverbounceAuth,
      baseUrl: () => 'https://api.neverbounce.com/v4.2',
      authLocation: 'queryParams',
      authMapping: async (auth) => {
        return {
          key: auth.secret_text,
        };
      },
    }),
  ],
  triggers: [],
});
