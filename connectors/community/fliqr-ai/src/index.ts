import { HttpMethod, createCustomApiCallAction, httpClient } from '@civitas/connector-common';
import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';
import { getFliqrAccountDetails } from './lib/actions/get-account-details';
import { fliqrConfig } from './lib/common/models';
import { getFliqrAccountFlows } from './lib/actions/get-account-flows';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { fliqrAuth } from './lib/auth';

export const fliqrAi = createConnector({
  displayName: 'Fliqr AI',
  description:
    'Omnichannel AI chatbot enhancing customer interactions across WhatsApp, Facebook, Instagram, Telegram, and 6 other platforms.',

  logoUrl: 'https://cdn.activepieces.com/pieces/fliqr-ai.png',
  authors: ["drona2938"],
  categories: [ConnectorCategory.COMMUNICATION,ConnectorCategory.CUSTOMER_SUPPORT,ConnectorCategory.MARKETING],
  auth: fliqrAuth,
  actions: [ getFliqrAccountDetails, 
    getFliqrAccountFlows,
    createCustomApiCallAction({
      baseUrl: () => fliqrConfig.baseUrl,
      auth: fliqrAuth,
      authMapping: async (auth) => ({
        [fliqrConfig.accessTokenHeaderKey]: `${auth}`,
      }),
    }),
  ],
  triggers: [],
});
