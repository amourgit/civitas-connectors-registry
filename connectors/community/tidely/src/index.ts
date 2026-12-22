import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { importInvoice } from './lib/actions/import-invoice';
import { tidelyAuth } from './lib/common/auth';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { create } from 'domain';
import { createAPlan } from './lib/actions/create-a-plan';

export const tidely = createConnector({
  displayName: 'Tidely',
  auth: tidelyAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/tidely.png',
  authors: ['sanket-a11y'],
  actions: [
    importInvoice,
    createAPlan,
    createCustomApiCallAction({
      auth: tidelyAuth,
      baseUrl: () => 'https://api.tidely.com/api/v1',
      authMapping: async (auth) => {
        return {
          'X-Authorization': auth.secret_text,
        };
      },
    }),
  ],
  triggers: [],
});
