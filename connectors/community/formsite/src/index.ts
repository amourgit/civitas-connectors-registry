import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { newFormResult } from './lib/triggers/new-form-result';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const formsiteAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Formsite API Key',
  required: true,
});

export const formsite = createConnector({
  displayName: 'Formsite',
  auth: ConnectorAuth.None(),
  description:
    'Formsite is an online form builder that allows you to create forms and surveys easily.',
  categories: [ConnectorCategory.SALES_AND_CRM],
  logoUrl: 'https://cdn.activepieces.com/pieces/formsite.png',
  authors: ['sanket-a11y'],
  actions: [],
  triggers: [newFormResult],
});
