import { createConnector } from '@civitas/connector-sdk';
import { cryptolensAuth } from './lib/common/auth';
import { addCustomer } from './lib/actions/add-customer';
import { blockKey } from './lib/actions/block-key';
import { createKey } from './lib/actions/create-key';
import { extendLicense } from './lib/actions/extend-license';
import { newApiEvent } from './lib/triggers/new-api-event';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const cryptolens = createConnector({
  displayName: 'Cryptolens',
  auth: cryptolensAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/cryptolens.png',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  description:
    'Cryptolens is a Software Licensing as a Service (SLaaS) platform that provides developers with tools to manage software licenses, protect against piracy, and analyze usage data.',
  actions: [
    addCustomer,
    blockKey,
    createKey,
    extendLicense,
    createCustomApiCallAction({
      auth: cryptolensAuth,
      baseUrl: () => 'https://api.cryptolens.io/api',
      authLocation: 'queryParams',
      authMapping: async (auth) => {
        return {
          token: `${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [newApiEvent],
});
