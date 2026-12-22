import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { runWorkflow } from './lib/actions/run-workflow';
import { burstyAiAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const burstyAi = createConnector({
  displayName: 'BurstyAI',
  auth: burstyAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/bursty-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  description:
    "Automate content creation, SEO optimization, email outreach, and influencer partnerships with BurstyAI's no-code AI workflows.",
  authors: ['sanket-a11y'],
  actions: [runWorkflow],
  triggers: [],
});
