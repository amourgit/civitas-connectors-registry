import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { sardisAuth } from './lib/auth';
import { sendPaymentAction } from './lib/actions/send-payment';
import { checkBalanceAction } from './lib/actions/check-balance';
import { checkPolicyAction } from './lib/actions/check-policy';
import { setSpendingPolicyAction } from './lib/actions/set-policy';
import { listTransactionsAction } from './lib/actions/list-transactions';

export const sardis = createConnector({
  displayName: 'Sardis',
  description: 'Policy-controlled payments for AI agents.',
  logoUrl: 'https://cdn.activepieces.com/pieces/sardis.png',
  authors: ['EfeDurmaz16', 'onyedikachi-david'],
  categories: [ConnectorCategory.PAYMENT_PROCESSING],
  auth: sardisAuth,
  actions: [
    sendPaymentAction,
    checkBalanceAction,
    checkPolicyAction,
    setSpendingPolicyAction,
    listTransactionsAction,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.sardis.sh/api/v2',
      auth: sardisAuth,
      authMapping: async (auth) => ({
        'X-API-Key': auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});
