import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { katanaAuth } from './lib/common/auth';
import { BASE_URL } from './lib/common/constants';
import { createCustomer } from './lib/actions/create-customer';
import { createSalesOrder } from './lib/actions/create-sales-order';
import { findCustomer } from './lib/actions/find-customer';

export const katana = createConnector({
  displayName: 'Katana',
  auth: katanaAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/katana.png',
  description:
    'Katana is a cloud-based manufacturing ERP software for inventory, production, and order management.',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ["onyedikachi-david"],
  actions: [
    createCustomer,
    createSalesOrder,
    findCustomer,
    createCustomApiCallAction({
      auth: katanaAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
