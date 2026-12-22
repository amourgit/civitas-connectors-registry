import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { sendReviewInvite } from './lib/actions/send-review-invite';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { cloutlyAuth } from './lib/auth';

export const cloutly = createConnector({
  displayName: 'Cloutly',
  description: 'Review Management Tool',
  auth: cloutlyAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/cloutly.svg',
  categories: [ConnectorCategory.MARKETING],
  authors: ['joshuaheslin'],
  actions: [
    sendReviewInvite,
    createCustomApiCallAction({
      baseUrl: () => {
        return 'https://app.cloutly.com/api/v1';
      },
      auth: cloutlyAuth,
      authMapping: async (auth) => ({
        'x-app': 'activepieces',
        'x-api-key': auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});
