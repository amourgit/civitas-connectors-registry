import { createConnector } from '@civitas/connector-sdk';
import { esignaturesAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createContract } from './lib/actions/create-contract';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const esignatures = createConnector({
  displayName: 'eSignatures',
  auth: esignaturesAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/esignatures.png',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.SALES_AND_CRM],
  actions: [
    createContract,
    createCustomApiCallAction({
      baseUrl: () => `https://esignatures.com/api`,
      authLocation: 'queryParams',
      auth: esignaturesAuth,
      authMapping: async (auth) => {
        return {
          token: `${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [],
});
