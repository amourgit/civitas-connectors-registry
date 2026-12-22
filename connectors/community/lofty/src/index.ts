import { createConnector } from '@civitas/connector-sdk';
import { loftyAuth } from './lib/common/auth';
import { createLead } from './lib/actions/create-lead';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createTransaction } from './lib/actions/create-transaction';
import { updateLead } from './lib/actions/update-lead';
import { updateTransaction } from './lib/actions/update-transaction';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const lofty = createConnector({
  displayName: 'Lofty',
  auth: loftyAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/lofty.png',
  categories: [ConnectorCategory.SALES_AND_CRM],
  description:
    'Lofty is a product of the technology company Lofty Inc, which offers a complete tech solution for real estate agents.',
  authors: ['sanket-a11y'],
  actions: [
    createLead,
    createTransaction,
    updateLead,
    updateTransaction,
    createCustomApiCallAction({
      auth: loftyAuth,
      baseUrl: () => 'https://api.lofty.ai/v1',
      authMapping: async (auth) => ({
        Authorization: `token ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
