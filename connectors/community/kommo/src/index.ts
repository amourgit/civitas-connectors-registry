import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { leadStatusChangedTrigger, newContactAddedTrigger, newLeadCreatedTrigger, newTaskCreatedTrigger } from "./lib/triggers";
import { findLeadAction, updateContactAction, createLeadAction, createContactAction, findContactAction, findCompanyAction, updateLeadAction } from "./lib/actions";
import { createCustomApiCallAction } from '@civitas/connector-common';
import { kommoAuth } from './lib/auth';

export const kommo = createConnector({
  displayName: 'Kommo',
  auth: kommoAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/kommo.png',
  categories: [ConnectorCategory.COMMUNICATION, ConnectorCategory.SALES_AND_CRM],
  authors: ['krushnarout', 'kishanprmr'],
  actions: [findLeadAction, updateContactAction, createLeadAction, updateLeadAction, createContactAction, findContactAction, findCompanyAction,
    createCustomApiCallAction({
      auth: kommoAuth,
      props: {
        url: {
          description: "Full URL, or a path relative to your Kommo account's /api/v4 address.",
          placeholder: '/leads?limit=10',
        },
      },
      baseUrl: (auth) => {
        if (!auth) {
          return '';
        }
        const authValue = auth.props;
        return `https://${authValue.subdomain}.kommo.com/api/v4`
      },
      authMapping: async (auth) => {
        const authValue = auth.props;
        return {
          Authorization: `Bearer ${authValue.apiToken}`
        }

      }
    })
  ],
  triggers: [leadStatusChangedTrigger, newContactAddedTrigger, newLeadCreatedTrigger, newTaskCreatedTrigger],
});
