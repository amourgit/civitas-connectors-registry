import {
  CredentialValueForAuthProperty,
  createConnector,
  ConnectorAuth,
} from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { getOpportunity } from './lib/actions/get-opportunity';
import { updateOpportunityStage } from './lib/actions/update-opportunity-stage';
import { listOpportunityForms } from './lib/actions/list-opportunity-forms';
import { listOpportunityFeedback } from './lib/actions/list-opportunity-feedback';
import { addFeedbackToOpportunity } from './lib/actions/add-feedback-to-opportunity';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const LEVER_BASE_URL = 'https://api.lever.co/v1';

export const leverAuth = ConnectorAuth.CustomAuth({
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API key',
      required: true,
    }),
  },
  required: true,
});

export type LeverAuth = CredentialValueForAuthProperty<typeof leverAuth>;
export const lever = createConnector({
  displayName: 'Lever',
  auth: leverAuth,
  description:
    'Lever is a modern, collaborative recruiting platform that powers a more human approach to hiring.',
  categories: [ConnectorCategory.HUMAN_RESOURCES],
  logoUrl: 'https://cdn.activepieces.com/pieces/lever.png',
  authors: ['AdamSelene'],
  actions: [
    getOpportunity,
    updateOpportunityStage,
    listOpportunityForms,
    listOpportunityFeedback,
    addFeedbackToOpportunity,
    createCustomApiCallAction({
      baseUrl: () => {
        return LEVER_BASE_URL;
      },
      auth: leverAuth,
      authMapping: async (auth) => {
        const { apiKey } = auth.props;
        return {
          Authorization:
            'Basic ' + Buffer.from(`${apiKey}:`).toString('base64'),
        };
      },
    }),
  ],
  triggers: [],
});
