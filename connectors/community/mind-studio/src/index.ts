
import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { runWorkflowAction } from './lib/actions/run-workflow';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const mindStudioAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Your MindStudio API key (Bearer token).',
  required: true,
});

export const mindStudio = createConnector({
  displayName: 'MindStudio',
  description: 'Run MindStudio workflows and get AI results.',
  auth: mindStudioAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/mind-studio.png',
  authors: ['onyedikachi-david'],
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [runWorkflowAction],
  triggers: [],
});
    