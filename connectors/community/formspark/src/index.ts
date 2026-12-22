import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { newSubmissionTrigger } from './lib/triggers/new-submission.trigger';

export const formspark = createConnector({
  displayName: 'Formspark',
  auth: ConnectorAuth.None(),
  categories: [ConnectorCategory.FORMS_AND_SURVEYS],
  logoUrl: 'https://cdn.activepieces.com/pieces/formspark.png',
  authors: ['kishanprmr'],
  actions: [],
  triggers: [newSubmissionTrigger],
});
