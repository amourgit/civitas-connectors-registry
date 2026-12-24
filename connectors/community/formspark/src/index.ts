import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { newSubmissionTrigger } from './lib/triggers/new-submission.trigger';

export const formspark = createConnector({
  requires: ['public-url'],
  displayName: 'Formspark',
  auth: ConnectorAuth.None(),
  categories: [ConnectorCategory.FORMS_AND_SURVEYS],
  logoUrl: 'asset:logos/formspark.png',
  authors: [],
  actions: [],
  triggers: [newSubmissionTrigger],
});
