import { createConnector } from '@civitas/connector-sdk';
import { signrequestAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { sendSignrequest } from './lib/actions/send-signrequest';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const signrequest = createConnector({
  displayName: 'Signrequest',
  auth: signrequestAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/signrequest.png',
  categories: [ConnectorCategory.SALES_AND_CRM],
  authors: ['sanket-a11y'],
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
