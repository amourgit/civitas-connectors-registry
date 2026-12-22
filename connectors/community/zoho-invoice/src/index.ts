import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { zohoInvoiceAiActions } from './lib/actions/ai';
import { zohoInvoiceAuth } from './lib/auth';
import { zohoInvoiceClient } from './lib/common/client';
import { newInvoiceTrigger } from './lib/triggers/new-invoice';

export const zohoInvoice = createConnector({
  displayName: 'Zoho Invoice',
  description: 'Online invoicing software for businesses',

  auth: zohoInvoiceAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/zoho-invoice.png',
  categories: [ConnectorCategory.ACCOUNTING],
  authors: ["kishanprmr","MoShizzle","abuaboud"],
  actions: [
    ...zohoInvoiceAiActions,
    createCustomApiCallAction({
      baseUrl: (auth) => (auth ? zohoInvoiceClient.baseUrl({ auth }) : ''),
      auth: zohoInvoiceAuth,
      authMapping: async (auth) => zohoInvoiceClient.authHeaders({ auth }),
    }),
  ],
  triggers: [newInvoiceTrigger],
});
