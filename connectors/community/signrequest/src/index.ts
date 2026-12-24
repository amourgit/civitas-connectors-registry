import { createConnector } from '@civitas/connector-sdk';
import { signrequestAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { sendSignrequest } from './lib/actions/send-signrequest';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const signrequest = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'Signrequest',
  auth: signrequestAuth,
  logoUrl: 'asset:logos/signrequest.png',
  categories: [ConnectorCategory.SALES_AND_CRM],
  authors: [],
  actions: [
    sendSignrequest,
    createCustomApiCallAction({
      auth: signrequestAuth,
      baseUrl: () => 'https://signrequest.com/api/v1',
      authMapping: async (auth) => {
        return {
          Authorization: auth.secret_text,
        };
      },
    }),
  ],
  triggers: [],
});
