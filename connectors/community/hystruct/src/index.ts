import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createJob } from './lib/actions/create-job';
import { workflowEvent } from './lib/triggers/workflow-event';
import { hystructAuth } from './lib/auth';

export const hystruct = createConnector({
  displayName: 'Hystruct',
  description: 'AI-powered document structuring and data extraction',
  auth: hystructAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/hystruct.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['onyedikachi-david'],
  actions: [createJob],
  triggers: [workflowEvent],
});
